import { afterEach, describe, expect, mock, test } from "bun:test";
import { DailyTryAiError, DailyTryClient } from "../src/index.ts";
import { makeToken, mockFetch } from "./helpers.ts";

afterEach(() => {
  mock.restore();
});

const client = () => new DailyTryClient(makeToken());
const fast = { intervalMs: 1, timeoutMs: 1_000 };

const hint = (status: string, hintText: string | null = null) => ({
  id: "h1",
  requestId: "r1",
  status,
  hintText,
  additionalQuestionCount: 0,
  errorCode: null,
  errorMessage: null,
});

describe("questionHint", () => {
  test("polls the student_query endpoint until the hint is ready", async () => {
    const { requests } = mockFetch([
      { body: { data: { studentRequestLmsHint: { studentQuestionHint: hint("processing"), errors: [] } } } },
      { body: { data: { studentQuestionHint: hint("processing") } } },
      { body: { data: { studentQuestionHint: hint("success", "まず両辺を2で割ろう") } } },
    ]);

    const result = await client().ai.questionHint("q1", fast);
    expect(result?.hintText).toBe("まず両辺を2で割ろう");
    expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
      "/student_query",
      "/student_query",
      "/student_query",
    ]);
    expect(requests[0]!.body.variables).toEqual({ input: { questionId: "q1" } });
    expect(requests[1]!.body.variables).toEqual({ requestId: "r1" });
  });

  test("returns null when the problem has no answer textbook", async () => {
    mockFetch([
      {
        body: {
          data: {
            studentRequestLmsHint: {
              studentQuestionHint: null,
              errors: [
                {
                  name: "questionId",
                  type: "bad_request",
                  message: "この問題には解答教科書が設定されていないため、ヒントを生成できません。",
                },
              ],
            },
          },
        },
      },
    ]);
    expect(await client().ai.questionHint("q1", fast)).toBeNull();
  });

  test("throws a timeout error when the hint never finishes", async () => {
    mockFetch([
      { body: { data: { studentRequestLmsHint: { studentQuestionHint: hint("processing"), errors: [] } } } },
      ...Array.from({ length: 50 }, () => ({ body: { data: { studentQuestionHint: hint("processing") } } })),
    ]);
    const error = await client().ai.questionHint("q1", { intervalMs: 1, timeoutMs: 20 }).catch((e) => e);
    expect(error).toBeInstanceOf(DailyTryAiError);
    expect(error.code).toBe("timeout");
  });
});

describe("askAboutQuestion", () => {
  test("reports the follow-up limit with code limit", async () => {
    mockFetch([
      {
        body: {
          data: {
            studentRequestAdditionalQuestion: {
              studentQuestionHint: null,
              errors: [{ name: "base", type: "invalid", message: "追加質問は3回までです" }],
              success: false,
            },
          },
        },
      },
    ]);
    const error = await client().ai.askAboutQuestion("q1", "なぜ？", fast).catch((e) => e);
    expect(error).toBeInstanceOf(DailyTryAiError);
    expect(error.code).toBe("limit");
  });
});

describe("analyzeMaterial", () => {
  test("uploads the photo without the session token and waits for the answer", async () => {
    const material = { id: "m1", requestId: "r2", status: "success", hintText: "ヒント", answerText: "解説", subject: "math" };
    const { requests } = mockFetch([
      { body: { data: { studentStartExternalMaterialSession: { externalMaterialSession: { id: "s1", sessionUuid: "uuid-1" }, errors: [] } } } },
      { body: { data: { studentRequestExternalMaterialUploadUrl: { presignedUrl: "https://storage.example/upload", objectKey: "key-1", errors: [] } } } },
      { body: {} },
      { body: { data: { studentCreateExternalMaterial: { externalMaterial: { id: "m1" }, errors: [] } } } },
      { body: { data: { studentRequestExternalHintAnswer: { externalMaterial: { id: "m1", requestId: "r2" }, errors: [] } } } },
      { body: { data: { studentExternalMaterial: { ...material, status: "processing" } } } },
      { body: { data: { studentExternalMaterial: material } } },
    ]);

    const result = await client().ai.analyzeMaterial(new Uint8Array([1, 2, 3]), fast);
    expect(result.session).toEqual({ id: "s1", sessionUuid: "uuid-1" });
    expect(result.material.answerText).toBe("解説");

    const upload = requests[2]!;
    expect(upload.url).toBe("https://storage.example/upload");
    expect(upload.method).toBe("PUT");
    expect(upload.headers.get("authorization")).toBeNull();
    expect(upload.headers.get("content-type")).toBe("image/jpeg");
    expect(requests[4]!.body.variables).toEqual({ input: { externalMaterialSessionId: "s1", imageObjectKeys: ["key-1"] } });
  });
});

describe("addMaterialTodo", () => {
  test("converts the AI's subject and shortens the memo", async () => {
    const { requests } = mockFetch([
      { body: { data: { studentCreateExternalMaterialFreetextTodo: { studentTodo: { id: "t1" }, errors: [] } } } },
    ]);

    const id = await client().ai.addMaterialTodo({ id: "m1", subject: "society", answerText: "あ".repeat(400) }, "UNDERSTAND", {
      title: "地理のプリント",
    });
    expect(id).toBe("t1");
    const input = requests[0]!.body.variables.input;
    expect(input.subject).toBe("SOCIAL_STUDIES");
    expect(input.title).toBe("地理のプリント");
    expect(input.memoFreetext).toHaveLength(300);
  });
});

describe("askAboutMaterial", () => {
  test("rejects subjects the AI does not answer follow-ups for", async () => {
    const error = await client().ai.askAboutMaterial({ id: "m1", subject: "information" }).catch((e) => e);
    expect(error).toBeInstanceOf(DailyTryAiError);
  });
});
