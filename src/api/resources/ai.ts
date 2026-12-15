import * as docs from "../documents/ai.ts";
import * as studentQueryDocs from "../documents/student-query/ai.ts";
import { DailyTryAiError, DailyTryHttpError, type MutationErrorEntry } from "../errors.ts";
import type {
  SimilarQuestionsForMaterialQuery,
  SimilarQuestionsForMaterialVariables,
  UnitPointImagesQuery,
  UnitPointImagesVariables,
} from "../generated/operations.ts";
import type {
  QuestionDifficultyEnum,
  SearchSubjectEnum,
  StudentTodoUnderstandingLevelEnum,
} from "../generated/schema.ts";
import { Resource, throwIfMutationFailed } from "./resource.ts";

// The `student_query` schema cannot be introspected without logging in,
// so the types of its operations below are written by hand from the web app.

/** Processing state of an AI request. The web app treats anything other than these two as still running. */
export type AiStatus = "success" | "error" | (string & {});

export type QuestionHint = {
  id: string;
  requestId: string;
  status: AiStatus;
  hintText: string | null;
  additionalQuestionCount: number | null;
  errorCode: string | null;
  errorMessage: string | null;
};

type QuestionHintResponse = {
  id: string;
  requestId: string;
  status: AiStatus;
  additionalQuestionCount: number | null;
  responseText: string | null;
  responseErrorCode: string | null;
  responseErrorMessage: string | null;
};

export type ExternalMaterial = {
  id: string;
  requestId: string;
  status: AiStatus;
  /** How to approach the problem (解き方のポイント). */
  hintText: string | null;
  /** The worked answer (解説). */
  answerText: string | null;
  /** The answer to the latest follow-up question. */
  responseText: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  responseErrorCode: string | null;
  responseErrorMessage: string | null;
  /** Lowercase subject the AI detected, such as `"math"`. */
  subject: string | null;
  imageUrl: string | null;
  unitIds: string[] | null;
};

export type MaterialSession = {
  id: string;
  sessionUuid: string;
};

export type AiAnswer = {
  answer: string;
  /** Follow-up questions used so far. The web app allows three per problem. */
  additionalQuestionCount: number;
};

export type SimilarQuestionsForMaterial = SimilarQuestionsForMaterialQuery["searchSimilarQuestionsForExternalMaterial"];

export type AiPollingOptions = {
  /** How often to check for the result. */
  intervalMs?: number;
  /** How long to wait before giving up with a `DailyTryAiError` whose code is `"timeout"`. */
  timeoutMs?: number;
};

export type QuestionAiOptions = AiPollingOptions & {
  /** The lesson the problem was assigned in, if any. */
  studentTeachingId?: string;
};

export type MaterialImage = Blob | ArrayBuffer | Uint8Array;

export type AnalyzeMaterialOptions = AiPollingOptions & {
  /** MIME type of the image. Defaults to `image/jpeg`, which is what the web app uploads. */
  contentType?: string;
};

export type MaterialTodoOptions = {
  /** Defaults to "【AI解説】 YYYY/MM/DD 教科", like the web app. */
  title?: string;
  /** Defaults to the start of the AI's answer (up to 300 characters). */
  memo?: string;
};

const HINT_POLLING = { intervalMs: 3_000, timeoutMs: 60_000 };
const DEFAULT_POLLING = { intervalMs: 2_000, timeoutMs: 120_000 };
const MEMO_MAX_LENGTH = 300;
const NO_ANSWER_TEXTBOOK_MESSAGE = "この問題には解答教科書が設定されていないため、ヒントを生成できません。";
const QUESTION_LIMIT_MESSAGE = "追加質問は3回までです";

/** Subjects that follow-up questions about a photographed problem accept. */
const ASK_SUBJECTS = new Set(["ENGLISH", "MATH", "SOCIETY", "SCIENCE", "JAPANESE"]);

/** Maps the AI's subject names to the subjects todos use. */
const TODO_SUBJECTS: Record<string, SearchSubjectEnum> = {
  english: "ENGLISH",
  japanese: "JAPANESE",
  math: "MATHEMATICS",
  mathematics: "MATHEMATICS",
  information: "INFORMATION",
  science: "SCIENCE",
  society: "SOCIAL_STUDIES",
  social_studies: "SOCIAL_STUDIES",
  other: "OTHER",
};

const SUBJECT_LABELS: Record<SearchSubjectEnum, string> = {
  ENGLISH: "英語",
  JAPANESE: "国語",
  MATHEMATICS: "数学",
  SCIENCE: "理科",
  SOCIAL_STUDIES: "社会",
  INFORMATION: "情報",
  OTHER: "その他",
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Calls `check` every `intervalMs` until it returns a value, or throws once `timeoutMs` has passed. */
async function poll<T>(
  check: () => Promise<T | undefined>,
  options: AiPollingOptions,
  defaults: Required<AiPollingOptions>,
): Promise<T> {
  const intervalMs = options.intervalMs ?? defaults.intervalMs;
  const deadline = Date.now() + (options.timeoutMs ?? defaults.timeoutMs);
  while (Date.now() < deadline) {
    await sleep(intervalMs);
    const result = await check();
    if (result !== undefined) return result;
  }
  throw new DailyTryAiError("The AI did not answer in time", "timeout");
}

function throwIfAiRequestFailed(payload: { errors: MutationErrorEntry[] | null }) {
  const error = payload.errors?.[0];
  if (error?.message.includes(QUESTION_LIMIT_MESSAGE)) throw new DailyTryAiError(error.message, "limit");
  throwIfMutationFailed(payload);
}

function toTodoSubject(subject: string | null): SearchSubjectEnum {
  if (!subject) return "OTHER";
  if (subject in SUBJECT_LABELS) return subject as SearchSubjectEnum;
  return TODO_SUBJECTS[subject.toLowerCase()] ?? "OTHER";
}

function formatDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`;
}

function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 3)}...` : text;
}

/**
 * AI help (AI ヒント・AI 解説).
 *
 * - For problems in DAILY TRY: `questionHint()`, then `askAboutQuestion()` for follow-ups.
 * - For a photo of any problem: `analyzeMaterial()`, then `askAboutMaterial()`, `addMaterialTodo()`
 *   and finally `finishMaterialSession()`.
 *
 * These calls start AI processing on the backend and wait for the result, so they can take up to a minute or two.
 */
export class AiResource extends Resource {
  /**
   * Asks the AI for a hint on a problem and waits for it.
   * Returns null when the problem has no answer textbook, so no hint can be made.
   */
  async questionHint(questionId: string, options: QuestionAiOptions = {}): Promise<QuestionHint | null> {
    const data = await this.#studentQuery<{
      studentRequestLmsHint: { studentQuestionHint: QuestionHint | null; errors: MutationErrorEntry[] | null };
    }>(studentQueryDocs.REQUEST_QUESTION_HINT, {
      input: { questionId, studentTeachingId: options.studentTeachingId },
    });
    const payload = data.studentRequestLmsHint;
    const error = payload.errors?.[0];
    if (error?.type === "bad_request" && error.message === NO_ANSWER_TEXTBOOK_MESSAGE) return null;
    throwIfMutationFailed(payload);
    if (!payload.studentQuestionHint) throw new DailyTryAiError("The hint request returned no hint");

    const finished = (hint: QuestionHint) => {
      if (hint.status === "success") return hint;
      if (hint.status === "error") throw new DailyTryAiError(hint.errorMessage ?? "The AI failed to make a hint", hint.errorCode);
      return undefined;
    };
    const first = finished(payload.studentQuestionHint);
    if (first) return first;

    const { requestId } = payload.studentQuestionHint;
    return poll(
      async () => {
        const result = await this.#studentQuery<{ studentQuestionHint: QuestionHint | null }>(
          studentQueryDocs.QUESTION_HINT,
          { requestId },
        );
        return result.studentQuestionHint ? finished(result.studentQuestionHint) : undefined;
      },
      options,
      HINT_POLLING,
    );
  }

  /**
   * Asks the AI a follow-up question about a problem and waits for the answer.
   * Throws a `DailyTryAiError` with code `"limit"` once the follow-up limit is reached.
   */
  async askAboutQuestion(
    questionId: string,
    message = "さらに解説して",
    options: QuestionAiOptions = {},
  ): Promise<AiAnswer> {
    const data = await this.#studentQuery<{
      studentRequestAdditionalQuestion: {
        studentQuestionHint: QuestionHintResponse | null;
        errors: MutationErrorEntry[] | null;
      };
    }>(studentQueryDocs.ASK_ABOUT_QUESTION, {
      input: {
        targetType: "internal",
        targetId: questionId,
        message,
        requestKind: "FREE_TEXT_QUESTION",
        studentTeachingId: options.studentTeachingId,
      },
    });
    const payload = data.studentRequestAdditionalQuestion;
    throwIfAiRequestFailed(payload);
    const requestId = payload.studentQuestionHint?.requestId;
    if (!requestId) throw new DailyTryAiError("The follow-up question returned no request ID");

    return poll(
      async () => {
        const result = await this.#studentQuery<{ studentQuestionHint: QuestionHintResponse | null }>(
          studentQueryDocs.QUESTION_HINT_RESPONSE,
          { requestId },
        );
        const hint = result.studentQuestionHint;
        if (hint?.responseErrorCode) {
          const isLimit = hint.responseErrorMessage?.includes(QUESTION_LIMIT_MESSAGE);
          throw new DailyTryAiError(
            hint.responseErrorMessage ?? "The AI failed to answer",
            isLimit ? "limit" : hint.responseErrorCode,
          );
        }
        if (hint?.responseText == null) return undefined;
        return { answer: hint.responseText, additionalQuestionCount: hint.additionalQuestionCount ?? 0 };
      },
      options,
      DEFAULT_POLLING,
    );
  }

  /** Resets the follow-up question count for a problem, as the web app does when a problem is opened. */
  async resetQuestionCount(questionId: string, options: { studentTeachingId?: string } = {}): Promise<void> {
    const data = await this.#studentQuery<{
      studentResetAdditionalQuestionCount: { errors: MutationErrorEntry[] | null };
    }>(studentQueryDocs.RESET_QUESTION_COUNT, {
      input: { targetType: "internal", targetId: questionId, studentTeachingId: options.studentTeachingId },
    });
    throwIfMutationFailed(data.studentResetAdditionalQuestionCount);
  }

  /**
   * Uploads a photo of a problem (from any textbook or worksheet), asks the AI to solve it and waits for the result.
   * The returned session stays open for follow-up questions; close it with `finishMaterialSession()`.
   */
  async analyzeMaterial(
    image: MaterialImage,
    options: AnalyzeMaterialOptions = {},
  ): Promise<{ session: MaterialSession; material: ExternalMaterial }> {
    const contentType = options.contentType ?? "image/jpeg";
    const session = await this.#startMaterialSession();
    const objectKey = await this.#uploadMaterialImage(session.sessionUuid, image, contentType);

    const created = await this.#studentQuery<{
      studentCreateExternalMaterial: { externalMaterial: { id: string } | null; errors: MutationErrorEntry[] | null };
    }>(studentQueryDocs.CREATE_MATERIAL, { input: { sessionUuid: session.sessionUuid, objectKey } });
    throwIfMutationFailed(created.studentCreateExternalMaterial);
    if (!created.studentCreateExternalMaterial.externalMaterial) {
      throw new DailyTryAiError("Registering the photo returned no material");
    }

    const requested = await this.#studentQuery<{
      studentRequestExternalHintAnswer: {
        externalMaterial: { id: string; requestId: string } | null;
        errors: MutationErrorEntry[] | null;
      };
    }>(studentQueryDocs.REQUEST_MATERIAL_HINT_ANSWER, {
      input: { externalMaterialSessionId: session.id, imageObjectKeys: [objectKey] },
    });
    throwIfMutationFailed(requested.studentRequestExternalHintAnswer);
    const requestId = requested.studentRequestExternalHintAnswer.externalMaterial?.requestId;
    if (!requestId) throw new DailyTryAiError("Starting the analysis returned no request ID");

    const material = await poll(
      async () => {
        const current = await this.getMaterial(requestId);
        if (current?.status === "success") return current;
        if (current?.status === "error") {
          throw new DailyTryAiError(current.errorMessage ?? "The AI failed to analyze the photo", current.errorCode);
        }
        return undefined;
      },
      options,
      DEFAULT_POLLING,
    );
    return { session, material };
  }

  /** The current state of a photographed problem. */
  async getMaterial(requestId: string): Promise<ExternalMaterial | null> {
    const data = await this.#studentQuery<{ studentExternalMaterial: ExternalMaterial | null }>(
      studentQueryDocs.MATERIAL,
      { requestId },
    );
    return data.studentExternalMaterial;
  }

  /**
   * Asks the AI a follow-up question about a photographed problem and waits for the answer.
   * Throws a `DailyTryAiError` with code `"limit"` once the follow-up limit is reached.
   */
  async askAboutMaterial(
    material: Pick<ExternalMaterial, "id" | "subject">,
    message = "さらに解説して",
    options: AiPollingOptions = {},
  ): Promise<{ answer: string }> {
    const subject = material.subject?.toUpperCase();
    if (!subject || !ASK_SUBJECTS.has(subject)) {
      throw new DailyTryAiError(`Follow-up questions are not available for the subject "${material.subject}"`);
    }

    const data = await this.#studentQuery<{
      studentRequestAdditionalQuestion: {
        externalMaterial: { requestId: string } | null;
        errors: MutationErrorEntry[] | null;
      };
    }>(studentQueryDocs.ASK_ABOUT_MATERIAL, {
      input: { targetId: material.id, message, subject, requestKind: "FREE_TEXT_QUESTION" },
    });
    throwIfAiRequestFailed(data.studentRequestAdditionalQuestion);
    const requestId = data.studentRequestAdditionalQuestion.externalMaterial?.requestId;
    if (!requestId) throw new DailyTryAiError("The follow-up question returned no request ID");

    return poll(
      async () => {
        const current = await this.getMaterial(requestId);
        if (current?.responseErrorCode) {
          throw new DailyTryAiError(current.responseErrorMessage ?? "The AI failed to answer", current.responseErrorCode);
        }
        if (current?.responseText == null) return undefined;
        return { answer: current.responseText };
      },
      options,
      DEFAULT_POLLING,
    );
  }

  /** Saves a photographed problem as a todo, with the student's understanding of it. Returns the todo's ID. */
  async addMaterialTodo(
    material: Pick<ExternalMaterial, "id" | "subject" | "answerText">,
    understandingLevel: StudentTodoUnderstandingLevelEnum,
    options: MaterialTodoOptions = {},
  ): Promise<string> {
    const subject = toTodoSubject(material.subject);
    const data = await this.#studentQuery<{
      studentCreateExternalMaterialFreetextTodo: {
        studentTodo: { id: string } | null;
        errors: MutationErrorEntry[] | null;
      };
    }>(studentQueryDocs.CREATE_MATERIAL_TODO, {
      input: {
        externalMaterialId: material.id,
        understandingLevel,
        title: options.title ?? `【AI解説】 ${formatDate(new Date())} ${SUBJECT_LABELS[subject]}`,
        subject,
        memoFreetext: options.memo ?? (material.answerText ? truncate(material.answerText, MEMO_MAX_LENGTH) : null),
      },
    });
    const payload = data.studentCreateExternalMaterialFreetextTodo;
    throwIfMutationFailed(payload);
    if (!payload.studentTodo) throw new DailyTryAiError("Saving the todo returned no todo");
    return payload.studentTodo.id;
  }

  /** Closes a session started by `analyzeMaterial()`. */
  async finishMaterialSession(sessionUuid: string): Promise<void> {
    const data = await this.#studentQuery<{
      studentFinishExternalMaterialSession: { errors: MutationErrorEntry[] | null };
    }>(studentQueryDocs.FINISH_MATERIAL_SESSION, { input: { sessionUuid } });
    throwIfMutationFailed(data.studentFinishExternalMaterialSession);
  }

  /** DAILY TRY problems similar to a photographed problem. `gradeCode` is from `client.questions.grades()`. */
  async similarQuestionsForMaterial(
    externalMaterialId: string,
    gradeCode: string,
    options: { difficulty?: QuestionDifficultyEnum; first?: number; after?: string } = {},
  ): Promise<SimilarQuestionsForMaterial> {
    const data = await this.request<SimilarQuestionsForMaterialQuery, SimilarQuestionsForMaterialVariables>(
      docs.SIMILAR_QUESTIONS_FOR_MATERIAL,
      { externalMaterialId, gradeCode, ...options, first: options.first ?? 20 },
    );
    return data.searchSimilarQuestionsForExternalMaterial;
  }

  /** Images explaining the key points of a unit (ポイント). */
  async unitPointImages(unitId: string): Promise<string[]> {
    const data = await this.request<UnitPointImagesQuery, UnitPointImagesVariables>(docs.UNIT_POINT_IMAGES, { unitId });
    return data.pointImageUrls ?? [];
  }

  async #startMaterialSession(): Promise<MaterialSession> {
    const data = await this.#studentQuery<{
      studentStartExternalMaterialSession: {
        externalMaterialSession: MaterialSession | null;
        errors: MutationErrorEntry[] | null;
      };
    }>(studentQueryDocs.START_MATERIAL_SESSION, { input: {} });
    throwIfMutationFailed(data.studentStartExternalMaterialSession);
    const session = data.studentStartExternalMaterialSession.externalMaterialSession;
    if (!session) throw new DailyTryAiError("Starting a session returned no session");
    return { id: session.id, sessionUuid: session.sessionUuid };
  }

  /** Gets an upload URL for the session and uploads the image to it. Returns the uploaded object's key. */
  async #uploadMaterialImage(sessionUuid: string, image: MaterialImage, contentType: string): Promise<string> {
    const data = await this.#studentQuery<{
      studentRequestExternalMaterialUploadUrl: {
        presignedUrl: string | null;
        objectKey: string | null;
        errors: MutationErrorEntry[] | null;
      };
    }>(studentQueryDocs.REQUEST_MATERIAL_UPLOAD_URL, { input: { sessionUuid, contentType } });
    const { presignedUrl, objectKey } = data.studentRequestExternalMaterialUploadUrl;
    throwIfMutationFailed(data.studentRequestExternalMaterialUploadUrl);
    if (!presignedUrl || !objectKey) throw new DailyTryAiError("Requesting an upload URL returned no URL");

    // The presigned URL carries its own authorization, so this goes straight to storage without the session token.
    const response = await fetch(presignedUrl, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      body: image,
    });
    if (!response.ok) throw new DailyTryHttpError(`Uploading the image failed with HTTP ${response.status}`, response.status);
    return objectKey;
  }

  #studentQuery<TData>(document: string, variables: Record<string, unknown>): Promise<TData> {
    return this.request<TData, Record<string, unknown>>(document, variables, "student_query");
  }
}
