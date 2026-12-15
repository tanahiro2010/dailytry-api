import { spyOn } from "bun:test";

export function base64Url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

export function makeToken(claims: Record<string, unknown> = {}): string {
  const payload = { sub: "12345", name: "山田 太郎", roles: ["student"], iat: 1, exp: 4_000_000_000, ...claims };
  return `${base64Url({ alg: "HS256" })}.${base64Url(payload)}.signature`;
}

export type RecordedRequest = { url: string; method: string; headers: Headers; body: any };

/** Replaces `fetch` with a mock that returns `responses` in order and records each request. */
export function mockFetch(responses: Array<{ status?: number; body: unknown }>) {
  const requests: RecordedRequest[] = [];
  const queue = [...responses];
  const fetchMock = spyOn(globalThis, "fetch").mockImplementation((async (input: any, init?: RequestInit) => {
    const body = typeof init?.body === "string" ? JSON.parse(init.body) : init?.body;
    requests.push({ url: String(input), method: init?.method ?? "GET", headers: new Headers(init?.headers), body });
    const next = queue.shift();
    if (!next) throw new Error("Unexpected fetch");
    return new Response(JSON.stringify(next.body), { status: next.status ?? 200 });
  }) as typeof fetch);
  return { requests, fetchMock };
}
