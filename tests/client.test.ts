import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import {
  DailyTryAuthError,
  DailyTryClient,
  DailyTryGraphQLError,
  DailyTryMaintenanceError,
  DailyTryMutationError,
  decodeSessionToken,
} from "../src/index.ts";

function base64Url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function makeToken(claims: Record<string, unknown> = {}): string {
  const payload = { sub: "12345", name: "山田 太郎", roles: ["student"], iat: 1, exp: 4_000_000_000, ...claims };
  return `${base64Url({ alg: "HS256" })}.${base64Url(payload)}.signature`;
}

type RecordedRequest = { url: string; headers: Headers; body: any };

function mockFetch(responses: Array<{ status?: number; body: unknown }>) {
  const requests: RecordedRequest[] = [];
  const queue = [...responses];
  const fetchMock = spyOn(globalThis, "fetch").mockImplementation((async (input: any, init?: RequestInit) => {
    requests.push({
      url: String(input),
      headers: new Headers(init?.headers),
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    });
    const next = queue.shift();
    if (!next) throw new Error("Unexpected fetch");
    return new Response(JSON.stringify(next.body), { status: next.status ?? 200 });
  }) as typeof fetch);
  return { requests, fetchMock };
}

afterEach(() => {
  mock.restore();
});

describe("decodeSessionToken", () => {
  test("reads the claims of a JWT", () => {
    const claims = decodeSessionToken(makeToken());
    expect(claims.sub).toBe("12345");
    expect(claims.name).toBe("山田 太郎");
    expect(claims.roles).toEqual(["student"]);
  });

  test("rejects a token that is not a JWT", () => {
    expect(() => decodeSessionToken("not-a-token")).toThrow(DailyTryAuthError);
  });

  test("rejects a payload without the required claims", () => {
    expect(() => decodeSessionToken(`a.${base64Url({ sub: "1" })}.c`)).toThrow(DailyTryAuthError);
  });
});

describe("DailyTryClient.login", () => {
  test("posts the credentials and returns a client for the student", async () => {
    const token = makeToken();
    const { requests } = mockFetch([{ body: { token, initial: false } }]);

    const { client, initial } = await DailyTryClient.login("12345", "secret");

    expect(requests[0]!.url).toBe("https://backend.dailytry.trygroup.co.jp/api/v1/student/login");
    expect(requests[0]!.body).toEqual({ id: "12345", password: "secret" });
    expect(initial).toBe(false);
    expect(client.token).toBe(token);
    expect(client.studentId).toBe("12345");
  });

  test("throws DailyTryAuthError when the backend rejects the login", async () => {
    mockFetch([{ status: 400, body: { status: 400, error: "Bad Request" } }]);
    expect(DailyTryClient.login("12345", "wrong")).rejects.toBeInstanceOf(DailyTryAuthError);
  });

  test("throws DailyTryMaintenanceError during maintenance", async () => {
    mockFetch([{ status: 503, body: { errors: [{ message: "maintenance", extensions: { code: "SERVICE_UNAVAILABLE" } }] } }]);
    expect(DailyTryClient.login("12345", "secret")).rejects.toBeInstanceOf(DailyTryMaintenanceError);
  });

  test("rejects a token without the student role", async () => {
    mockFetch([{ body: { token: makeToken({ roles: ["teacher"] }), initial: false } }]);
    expect(DailyTryClient.login("12345", "secret")).rejects.toBeInstanceOf(DailyTryAuthError);
  });
});

describe("DailyTryClient requests", () => {
  test("sends the bearer token and the student ID", async () => {
    const student = { id: "12345", fullName: "山田 太郎" };
    const { requests } = mockFetch([{ body: { data: { student } } }]);
    const client = new DailyTryClient(makeToken());

    expect(await client.getStudent()).toEqual(student as any);
    expect(requests[0]!.url).toBe("https://backend.dailytry.trygroup.co.jp/graphql");
    expect(requests[0]!.headers.get("authorization")).toBe(`Bearer ${client.token}`);
    expect(requests[0]!.body.variables).toEqual({ studentId: "12345" });
  });

  test("can target the student_query endpoint", async () => {
    const { requests } = mockFetch([{ body: { data: { hello: "hi" } } }]);
    const client = new DailyTryClient(makeToken());

    await client.request("query { hello }", undefined, "student_query");
    expect(requests[0]!.url).toBe("https://backend.dailytry.trygroup.co.jp/student_query");
  });

  test("throws DailyTryAuthError when the backend requires authentication", async () => {
    mockFetch([{ body: { errors: [{ message: "Authentication required", extensions: { code: "REQUIRE_AUTHENTICATION" } }] } }]);
    const client = new DailyTryClient(makeToken());
    expect(client.getStudent()).rejects.toBeInstanceOf(DailyTryAuthError);
  });

  test("throws DailyTryGraphQLError for other GraphQL errors", async () => {
    mockFetch([{ body: { errors: [{ message: "Field 'x' doesn't exist" }] } }]);
    const client = new DailyTryClient(makeToken());
    expect(client.request("query { x }")).rejects.toBeInstanceOf(DailyTryGraphQLError);
  });

  test("throws DailyTryMutationError when a mutation payload has errors", async () => {
    mockFetch([
      { body: { data: { deleteStudentTodo: { studentTodo: null, errors: [{ name: "id", type: "invalid", message: "見つかりません" }] } } } },
    ]);
    const client = new DailyTryClient(makeToken());
    expect(client.deleteTodo("1")).rejects.toBeInstanceOf(DailyTryMutationError);
  });

  test("switches to the new token after a password change", async () => {
    const newToken = makeToken({ iat: 2 });
    mockFetch([{ body: { data: { updateStudentPassword: { token: newToken, errors: [] } } } }]);
    const client = new DailyTryClient(makeToken());

    await client.updatePassword("old", "new");
    expect(client.token).toBe(newToken);
  });
});
