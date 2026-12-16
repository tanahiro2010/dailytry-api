import {
  DailyTryAuthError,
  DailyTryGraphQLError,
  DailyTryHttpError,
  DailyTryMaintenanceError,
  type GraphQLErrorEntry,
} from "./errors.ts";

export const DEFAULT_BASE_URL = "https://backend.dailytry.trygroup.co.jp";

/**
 * The backend exposes two GraphQL endpoints. The web app uses `graphql` for almost everything,
 * and `student_query` for the AI features on the problem pages, which only exist there.
 */
export type GraphQLEndpoint = "graphql" | "student_query";

export type Variables = Record<string, unknown>;

type ApiBaseT = {
  url: Readonly<string>;
};

type GraphQLResponse<TData> = {
  data?: TData | null;
  errors?: GraphQLErrorEntry[];
};

const AUTH_ERROR_CODE = "REQUIRE_AUTHENTICATION";
const MAINTENANCE_ERROR_CODE = "SERVICE_UNAVAILABLE";

export function isMaintenanceResponse(errors: unknown): boolean {
  return (
    Array.isArray(errors) &&
    errors.some((error: GraphQLErrorEntry) => error?.extensions?.code === MAINTENANCE_ERROR_CODE)
  );
}

class ApiBase implements ApiBaseT {
  public url: string;
  #headers: Record<string, string> = {};

  constructor(base: string = DEFAULT_BASE_URL) {
    this.url = base;
  }

  protected setHeader(name: string, value: string | null) {
    if (value === null) {
      delete this.#headers[name];
    } else {
      this.#headers[name] = value;
    }
  }

  protected async fetch(path: string, init: RequestInit = {}): Promise<Response> {
    const headers = { ...this.#headers, ...(init.headers as Record<string, string> | undefined) };
    try {
      return await fetch(new URL(path, this.url), { ...init, headers });
    } catch (cause) {
      throw new DailyTryHttpError(`Request to ${path} failed`, 0, { cause });
    }
  }

  private async postJson(path: string, body: unknown): Promise<{ status: number; ok: boolean; json: any }> {
    const response = await this.fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    try {
      return { status: response.status, ok: response.ok, json: await response.json() };
    } catch (cause) {
      throw new DailyTryHttpError(`${path} returned a non-JSON response`, response.status, { cause });
    }
  }

  /**
   * Sends a GraphQL operation and returns its `data`.
   * Throws when the response has top-level `errors`.
   */
  async request<TData = any, TVariables extends Variables = Variables>(
    document: string,
    variables?: TVariables,
    endpoint: GraphQLEndpoint = "graphql",
  ): Promise<TData> {
    const { status, ok, json } = await this.postJson(`/${endpoint}`, { query: document, variables });
    const body = json as GraphQLResponse<TData>;

    if (body.errors?.length) {
      if (isMaintenanceResponse(body.errors)) throw new DailyTryMaintenanceError();
      if (body.errors.some((error) => error.extensions?.code === AUTH_ERROR_CODE)) {
        throw new DailyTryAuthError(body.errors.map((error) => error.message).join("; "));
      }
      throw new DailyTryGraphQLError(body.errors);
    }
    if (!ok || body.data == null) {
      throw new DailyTryHttpError(`GraphQL request failed with HTTP ${status}`, status);
    }
    return body.data;
  }
}

export { ApiBase, type ApiBaseT };
