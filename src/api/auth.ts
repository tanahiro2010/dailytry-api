import { isMaintenanceResponse } from "./base.ts";
import { DailyTryAuthError, DailyTryHttpError, DailyTryMaintenanceError } from "./errors.ts";

/** Claims carried by the session token (a JWT) that the login endpoint returns. */
export type SessionClaims = {
  /** The student ID. Most student queries take it as `studentId`. */
  sub: string;
  name?: string | null;
  roles: string[];
  /** Unix time (seconds) the token was issued. */
  iat: number;
  /** Unix time (seconds) the token expires. */
  exp: number;
  /** True while the student still uses the initial password. */
  initial?: boolean | null;
};

function decodeBase64Url(segment: string): string {
  const base64 = segment.replaceAll("-", "+").replaceAll("_", "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function isSessionClaims(value: unknown): value is SessionClaims {
  if (typeof value !== "object" || value === null) return false;
  const claims = value as Record<string, unknown>;
  return (
    typeof claims.sub === "string" &&
    typeof claims.iat === "number" &&
    typeof claims.exp === "number" &&
    Array.isArray(claims.roles) &&
    claims.roles.every((role) => typeof role === "string")
  );
}

/**
 * Reads the claims of a session token without verifying its signature.
 * Throws `DailyTryAuthError` when the token is not a JWT with the expected claims.
 */
export function decodeSessionToken(token: string): SessionClaims {
  const payload = token.split(".")[1];
  if (token.split(".").length !== 3 || !payload) {
    throw new DailyTryAuthError("Session token is not a JWT");
  }

  let claims: unknown;
  try {
    claims = JSON.parse(decodeBase64Url(payload));
  } catch (cause) {
    throw new DailyTryAuthError("Session token payload could not be decoded", { cause });
  }
  if (!isSessionClaims(claims)) {
    throw new DailyTryAuthError("Session token payload is missing required claims");
  }
  return claims;
}

export function isSessionExpired(claims: SessionClaims, now: Date = new Date()): boolean {
  return claims.exp * 1000 <= now.getTime();
}

const LOGIN_PATH = "/api/v1/student/login";

export type LoginResponse = {
  token: string;
  /** True when the account still uses its initial password. */
  initial: boolean;
};

/** Exchanges a student ID and password for a session token. */
export async function requestSessionToken(baseUrl: string, id: string, password: string): Promise<LoginResponse> {
  let response: Response;
  try {
    response = await fetch(new URL(LOGIN_PATH, baseUrl), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, password }),
    });
  } catch (cause) {
    throw new DailyTryHttpError("Student login request failed", 0, { cause });
  }

  let body: any;
  try {
    body = await response.json();
  } catch (cause) {
    throw new DailyTryHttpError("Student login returned a non-JSON response", response.status, { cause });
  }

  if (isMaintenanceResponse(body?.errors)) throw new DailyTryMaintenanceError();
  if (!response.ok || body?.error !== undefined) throw new DailyTryAuthError("Student login was rejected");
  if (typeof body?.token !== "string" || typeof body?.initial !== "boolean") {
    throw new DailyTryAuthError("Student login returned an invalid response");
  }
  return { token: body.token, initial: body.initial };
}
