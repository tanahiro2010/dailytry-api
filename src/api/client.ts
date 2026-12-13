import { ApiBase, DEFAULT_BASE_URL, type GraphQLEndpoint, type Variables } from "./base.ts";
import { decodeSessionToken, isSessionExpired, requestSessionToken, type SessionClaims } from "./auth.ts";
import { DailyTryAuthError, DailyTryMutationError, type MutationErrorEntry } from "./errors.ts";
import type {
  SearchSubjectEnum,
  StudentCreateStudentFreetextTodoInput,
  StudentTodoUnderstandingLevelEnum,
  StudentUpdateStudentTodoInput,
} from "./generated/schema.ts";
import * as ops from "./operations.ts";

export type DailyTryClientOptions = {
  /** Backend origin. Defaults to the production backend. */
  baseUrl?: string;
};

export type LoginResult = {
  client: DailyTryClient;
  /** True when the account still uses its initial password and must change it with `updatePassword`. */
  initial: boolean;
};

export type TodosByDeadlineOptions = {
  subject?: SearchSubjectEnum;
  understandingLevel?: StudentTodoUnderstandingLevelEnum;
  /** Page size for incomplete todos. Defaults to 20. */
  incompleteFirst?: number;
  incompleteAfter?: string;
  /** Page size for completed todos. Defaults to 20. */
  completedFirst?: number;
  completedAfter?: string;
};

function throwIfMutationFailed(errors: MutationErrorEntry[]) {
  if (errors.length > 0) throw new DailyTryMutationError(errors);
}

/**
 * Client for the DAILY TRY student site (https://student.dailytry.trygroup.co.jp/).
 *
 * ```ts
 * const { client } = await DailyTryClient.login("student-id", "password");
 * const student = await client.getStudent();
 * ```
 */
export class DailyTryClient extends ApiBase {
  #token: string;
  #session: SessionClaims;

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

  // -------------------------------------------------------------------------
  // Session

  async logout(): Promise<void> {
    const data = await this.request<ops.LogoutResult>(ops.LOGOUT);
    throwIfMutationFailed(data.logout.errors);
  }

  /** Changes the password. The client switches to the new token the backend returns. */
  async updatePassword(oldPassword: string, password: string): Promise<void> {
    const data = await this.request<ops.UpdateStudentPasswordResult>(ops.UPDATE_STUDENT_PASSWORD, {
      input: { oldPassword, password },
    });
    throwIfMutationFailed(data.updateStudentPassword.errors);
    if (data.updateStudentPassword.token) this.#setToken(data.updateStudentPassword.token);
  }

  // -------------------------------------------------------------------------
  // Student

  async getStudent(): Promise<ops.Student | null> {
    const data = await this.request<ops.StudentResult>(ops.STUDENT, { studentId: this.studentId });
    return data.student;
  }

  /** Goals, objectives, totals and the next lesson, as shown on the home screen. */
  async getDashboard(): Promise<ops.StudentDashboardResult> {
    return this.request<ops.StudentDashboardResult>(ops.STUDENT_DASHBOARD, {
      studentId: this.studentId,
      goalStatus: "CONTINUED",
      objectivesStatus: "CONTINUED",
    });
  }

  async getNotifications(): Promise<{ lastViewedAt: string | null; notifications: ops.Notification[] }> {
    const data = await this.request<ops.ViewerNotificationsResult>(ops.VIEWER_NOTIFICATIONS);
    return {
      lastViewedAt: data.viewer.lastNotificationViewedAt ?? null,
      notifications: data.viewer.notifications ?? [],
    };
  }

  /** Marks all notifications as read. Returns the new last-viewed time. */
  async markNotificationsAsRead(): Promise<string | null> {
    const data = await this.request<ops.UpdateLastNotificationViewedAtResult>(ops.UPDATE_LAST_NOTIFICATION_VIEWED_AT);
    throwIfMutationFailed(data.updateLastNotificationViewedAt.errors);
    return data.updateLastNotificationViewedAt.lastNotificationViewedAt;
  }

  // -------------------------------------------------------------------------
  // Todos

  /** Dates that have todos, with per-type counts. `startDate` is `YYYY-MM-DD`. */
  async getTodoDates(startDate?: string): Promise<ops.TodoDatesByRegistrationDateResult["todoDatesByRegistrationDate"]> {
    const data = await this.request<ops.TodoDatesByRegistrationDateResult>(ops.TODO_DATES_BY_REGISTRATION_DATE, {
      studentId: this.studentId,
      todoStartDate: startDate,
    });
    return data.todoDatesByRegistrationDate;
  }

  /** Todos registered on `date` (`YYYY-MM-DD`). */
  async getTodosByDate(date: string, subject?: SearchSubjectEnum): Promise<ops.TodoWithTeaching[]> {
    const data = await this.request<ops.TodoListByRegistrationDateResult>(ops.TODO_LIST_BY_REGISTRATION_DATE, {
      studentId: this.studentId,
      date,
      subject,
    });
    return data.todoListByRegistrationDate;
  }

  /** Incomplete and completed todos ordered by deadline, with cursor pagination. */
  async getTodosByDeadline(
    options: TodosByDeadlineOptions = {},
  ): Promise<ops.TodoListByExpiredDateResult["todoListByExpiredDate"]> {
    const data = await this.request<ops.TodoListByExpiredDateResult>(ops.TODO_LIST_BY_EXPIRED_DATE, {
      studentId: this.studentId,
      subject: options.subject,
      understandingLevel: options.understandingLevel,
      incompleteFirst: options.incompleteFirst ?? 20,
      incompleteAfter: options.incompleteAfter,
      completedFirst: options.completedFirst ?? 20,
      completedAfter: options.completedAfter,
    });
    return data.todoListByExpiredDate;
  }

  async createTodo(input: Omit<StudentCreateStudentFreetextTodoInput, "clientMutationId">): Promise<ops.Todo> {
    const data = await this.request<ops.StudentCreateFreetextTodoResult>(ops.STUDENT_CREATE_FREETEXT_TODO, { input });
    const { studentTodo, errors } = data.studentCreateStudentFreetextTodo;
    throwIfMutationFailed(errors);
    return studentTodo!;
  }

  async updateTodo(input: Omit<StudentUpdateStudentTodoInput, "clientMutationId">): Promise<ops.Todo> {
    const data = await this.request<ops.StudentUpdateTodoResult>(ops.STUDENT_UPDATE_TODO, { input });
    const { studentTodo, errors } = data.studentUpdateStudentTodo;
    throwIfMutationFailed(errors);
    return studentTodo!;
  }

  /** Updates only the understanding level of a todo. */
  async setTodoUnderstandingLevel(id: string, understandingLevel: StudentTodoUnderstandingLevelEnum): Promise<ops.Todo> {
    return this.updateTodo({ id, understandingLevel, onlyUnderstandingLevel: true });
  }

  async deleteTodo(id: string): Promise<ops.Todo> {
    const data = await this.request<ops.DeleteStudentTodoResult>(ops.DELETE_STUDENT_TODO, {
      input: { studentId: this.studentId, id },
    });
    const { studentTodo, errors } = data.deleteStudentTodo;
    throwIfMutationFailed(errors);
    return studentTodo!;
  }

  // -------------------------------------------------------------------------
  // Study time

  /** Total study time and the monthly breakdown. */
  async getStudyTime(): Promise<{ total: number; monthly: ops.StudyTimeTerm[] }> {
    const data = await this.request<ops.StudyTimeResult>(ops.STUDY_TIME, { studentId: this.studentId });
    return {
      total: data.student?.totalStudyTime ?? 0,
      monthly: data.student?.monthlyStudyTimeList ?? [],
    };
  }

  /** Study time per year, or per half year when `semiAnnual` is true. */
  async getStudyTimeSummaries(semiAnnual = false): Promise<ops.StudyTimeTerm[]> {
    const data = await this.request<ops.StudyTimeAnnualSummariesResult>(ops.STUDY_TIME_ANNUAL_SUMMARIES, {
      studentId: this.studentId,
      semiAnnualFlg: semiAnnual,
    });
    return data.studyTimeAnnualSummaries;
  }

  // -------------------------------------------------------------------------
  // Teachings

  /** Lesson reports released in the given month (`month` is 1-12). */
  async getTeachings(year: number, month: number): Promise<ops.ReleasedTeaching[]> {
    const data = await this.request<ops.ReleasedStudentTeachingsResult>(ops.RELEASED_STUDENT_TEACHINGS, {
      studentId: this.studentId,
      year,
      month,
    });
    return data.student?.releasedStudentTeachings ?? [];
  }

  async getLatestTeachings(): Promise<ops.LatestReleasedTeaching[]> {
    const data = await this.request<ops.LatestReleasedStudentTeachingsResult>(ops.LATEST_RELEASED_STUDENT_TEACHINGS, {
      studentId: this.studentId,
    });
    return data.student?.latestReleasedStudentTeachings ?? [];
  }
}
