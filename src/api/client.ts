import { decodeSessionToken, isSessionExpired, requestSessionToken, type SessionClaims } from "./auth.ts";
import { ApiBase, DEFAULT_BASE_URL, type GraphQLEndpoint, type Variables } from "./base.ts";
import * as sessionDocs from "./documents/session.ts";
import { DailyTryAuthError } from "./errors.ts";
import type {
  LogoutMutation,
  LogoutVariables,
  UpdatePasswordMutation,
  UpdatePasswordVariables,
} from "./generated/operations.ts";
import { AiResource } from "./resources/ai.ts";
import { BookmarksResource } from "./resources/bookmarks.ts";
import { ExamsResource } from "./resources/exams.ts";
import { GoalsResource } from "./resources/goals.ts";
import { NotificationsResource } from "./resources/notifications.ts";
import { ObjectivesResource } from "./resources/objectives.ts";
import { PastExamsResource } from "./resources/past-exams.ts";
import { PrintResource } from "./resources/print.ts";
import { QuestionsResource } from "./resources/questions.ts";
import { throwIfMutationFailed } from "./resources/resource.ts";
import { SchedulesResource } from "./resources/schedules.ts";
import { StatsResource } from "./resources/stats.ts";
import { StudentResource } from "./resources/student.ts";
import { TeachingsResource } from "./resources/teachings.ts";
import { TextbooksResource } from "./resources/textbooks.ts";
import { TodosResource } from "./resources/todos.ts";

export type DailyTryClientOptions = {
  /** Backend origin. Defaults to the production backend. */
  baseUrl?: string;
};

export type LoginResult = {
  client: DailyTryClient;
  /** True when the account still uses its initial password and must change it with `updatePassword`. */
  initial: boolean;
};

/**
 * Client for the DAILY TRY student site (https://student.dailytry.trygroup.co.jp/).
 * Methods are grouped by feature, such as `client.todos` and `client.schedules`.
 *
 * ```ts
 * const { client } = await DailyTryClient.login("student-id", "password");
 * const student = await client.student.get();
 * ```
 */
export class DailyTryClient extends ApiBase {
  #token: string;
  #session: SessionClaims;

  /** Profile, home screen and survey. */
  readonly student = new StudentResource(this);
  /** Notifications (お知らせ). */
  readonly notifications = new NotificationsResource(this);
  /** Lesson schedule (授業予定 / カレンダー). */
  readonly schedules = new SchedulesResource(this);
  /** Lessons that have been held, and their reports (授業レポート). */
  readonly teachings = new TeachingsResource(this);
  /** Todos (やること). */
  readonly todos = new TodosResource(this);
  /** Long-term goals (ゴール). */
  readonly goals = new GoalsResource(this);
  /** Objectives (目標). */
  readonly objectives = new ObjectivesResource(this);
  /** Exam schedule and results (テスト). */
  readonly exams = new ExamsResource(this);
  /** Study time and completed todo counts (がんばったこと). */
  readonly stats = new StatsResource(this);
  /** Textbooks on the bookshelf (本棚). */
  readonly textbooks = new TextbooksResource(this);
  /** Problem search (問題検索). */
  readonly questions = new QuestionsResource(this);
  /** Bookmarks (ブックマーク). */
  readonly bookmarks = new BookmarksResource(this);
  /** Past exams (過去問). */
  readonly pastExams = new PastExamsResource(this);
  /** Printing at a classroom printer (印刷). */
  readonly print = new PrintResource(this);
  /** AI hints and explanations (AI ヒント・AI 解説). */
  readonly ai = new AiResource(this);

  constructor(token: string, options: DailyTryClientOptions = {}) {
    super(options.baseUrl ?? DEFAULT_BASE_URL);
    this.#token = token;
    this.#session = decodeSessionToken(token);
    this.setHeader("authorization", `Bearer ${token}`);
  }

  /** Logs in with the student ID and password used on the login page. */
  static async login(id: string, password: string, options: DailyTryClientOptions = {}): Promise<LoginResult> {
    const { token, initial } = await requestSessionToken(options.baseUrl ?? DEFAULT_BASE_URL, id, password);
    const client = new DailyTryClient(token, options);
    if (!client.session.roles.includes("student")) {
      throw new DailyTryAuthError("The account is not a student account");
    }
    return { client, initial };
  }

  /** The session token (JWT). Save it to restore the session later with `new DailyTryClient(token)`. */
  get token(): string {
    return this.#token;
  }

  get session(): SessionClaims {
    return this.#session;
  }

  /** The logged-in student's ID (the token's `sub` claim). */
  get studentId(): string {
    return this.#session.sub;
  }

  get isExpired(): boolean {
    return isSessionExpired(this.#session);
  }

  #setToken(token: string) {
    this.#session = decodeSessionToken(token);
    this.#token = token;
    this.setHeader("authorization", `Bearer ${token}`);
  }

  /**
   * Sends any GraphQL operation. Use this for operations without a dedicated method;
   * see src/api/generated/schema.ts and schema/schema.json for what the backend accepts.
   */
  override request<TData = any, TVariables extends Variables = Variables>(
    document: string,
    variables?: TVariables,
    endpoint?: GraphQLEndpoint,
  ): Promise<TData> {
    return super.request<TData, TVariables>(document, variables, endpoint);
  }

  async logout(): Promise<void> {
    const data = await this.request<LogoutMutation, LogoutVariables>(sessionDocs.LOGOUT, {});
    throwIfMutationFailed(data.logout);
  }

  /** Changes the password. The client switches to the new token the backend returns. */
  async updatePassword(oldPassword: string, password: string): Promise<void> {
    const data = await this.request<UpdatePasswordMutation, UpdatePasswordVariables>(sessionDocs.UPDATE_PASSWORD, {
      input: { oldPassword, password },
    });
    throwIfMutationFailed(data.updateStudentPassword);
    if (data.updateStudentPassword.token) this.#setToken(data.updateStudentPassword.token);
  }
}
