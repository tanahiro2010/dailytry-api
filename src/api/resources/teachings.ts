import * as docs from "../documents/teachings.ts";
import type {
  ChangeTeachingObjectiveMutation,
  ChangeTeachingObjectiveVariables,
  LatestReleasedTeachingsQuery,
  LatestReleasedTeachingsVariables,
  RegisterTeachingObjectiveMutation,
  RegisterTeachingObjectiveVariables,
  ReleasedTeachingsQuery,
  ReleasedTeachingsVariables,
  SelfStudyingReportQuery,
  SelfStudyingReportVariables,
  TeachingAiAnalysisQuery,
  TeachingAiAnalysisVariables,
  TeachingReportQuery,
  TeachingReportVariables,
} from "../generated/operations.ts";
import { mutationResult, Resource } from "./resource.ts";

export type ReleasedTeaching = NonNullable<ReleasedTeachingsQuery["student"]>["releasedStudentTeachings"][number];
export type LatestReleasedTeaching = NonNullable<
  LatestReleasedTeachingsQuery["student"]
>["latestReleasedStudentTeachings"][number];
export type TeachingReport = NonNullable<TeachingReportQuery["viewer"]["releasedStudentTeaching"]>;
export type SelfStudyingReport = NonNullable<SelfStudyingReportQuery["viewer"]["releasedStudentTeaching"]>;
export type TeachingAiAnalysis = NonNullable<TeachingAiAnalysisQuery["studentTeachingAiAnalysis"]>;
export type TeachingObjectiveResult = RegisterTeachingObjectiveMutation["registerStudentTeaching"];

export type SetTeachingObjectiveOptions = {
  /** Register even when the backend asks for confirmation (for example, when the objective has expired). */
  force?: boolean;
};

/**
 * Lessons that have been held (授業), with their reports.
 * Lessons are identified by `leapTeachingScheduleId`.
 */
export class TeachingsResource extends Resource {
  /** Lessons whose reports were released in a month (`month` is 1-12). */
  async list(year: number, month: number): Promise<ReleasedTeaching[]> {
    const data = await this.request<ReleasedTeachingsQuery, ReleasedTeachingsVariables>(docs.RELEASED_TEACHINGS, {
      studentId: this.studentId,
      year,
      month,
    });
    return data.student?.releasedStudentTeachings ?? [];
  }

  /** The most recently released lessons, with their scores. */
  async latest(): Promise<LatestReleasedTeaching[]> {
    const data = await this.request<LatestReleasedTeachingsQuery, LatestReleasedTeachingsVariables>(
      docs.LATEST_RELEASED_TEACHINGS,
      { studentId: this.studentId },
    );
    return data.student?.latestReleasedStudentTeachings ?? [];
  }

  /** The lesson report (授業レポート): what was covered, understanding, motivation, the teacher's comment and the lesson's todos. */
  async report(leapTeachingScheduleId: string): Promise<TeachingReport | null> {
    const data = await this.request<TeachingReportQuery, TeachingReportVariables>(docs.TEACHING_REPORT, {
      studentId: this.studentId,
      leapTeachingScheduleId,
    });
    return data.viewer.releasedStudentTeaching;
  }

  /** The self-study report (自習レポート) attached to a lesson, with the practice and homework todos. */
  async selfStudyingReport(leapTeachingScheduleId: string): Promise<SelfStudyingReport | null> {
    const data = await this.request<SelfStudyingReportQuery, SelfStudyingReportVariables>(docs.SELF_STUDYING_REPORT, {
      studentId: this.studentId,
      leapTeachingScheduleId,
    });
    return data.viewer.releasedStudentTeaching;
  }

  /** The AI summary of a lesson. Only lessons with the newer report format have one. */
  async aiAnalysis(leapTeachingScheduleId: string): Promise<TeachingAiAnalysis | null> {
    const data = await this.request<TeachingAiAnalysisQuery, TeachingAiAnalysisVariables>(docs.TEACHING_AI_ANALYSIS, {
      studentCode: this.studentId,
      leapTeachingScheduleId,
    });
    return data.studentTeachingAiAnalysis;
  }

  /** Links an objective to a lesson that has none yet. */
  async registerObjective(
    leapTeachingScheduleId: string,
    studentObjectiveId: string,
    options: SetTeachingObjectiveOptions = {},
  ): Promise<TeachingObjectiveResult> {
    const data = await this.request<RegisterTeachingObjectiveMutation, RegisterTeachingObjectiveVariables>(
      docs.REGISTER_TEACHING_OBJECTIVE,
      { input: { studentId: this.studentId, leapTeachingScheduleId, studentObjectiveId, force: options.force } },
    );
    return mutationResult(data.registerStudentTeaching, data.registerStudentTeaching);
  }

  /** Changes the objective linked to a lesson. */
  async changeObjective(
    leapTeachingScheduleId: string,
    studentObjectiveId: string,
    options: SetTeachingObjectiveOptions = {},
  ): Promise<TeachingObjectiveResult> {
    const data = await this.request<ChangeTeachingObjectiveMutation, ChangeTeachingObjectiveVariables>(
      docs.CHANGE_TEACHING_OBJECTIVE,
      { input: { studentId: this.studentId, leapTeachingScheduleId, studentObjectiveId, force: options.force } },
    );
    return mutationResult(data.changeStudentTeachingObjective, data.changeStudentTeachingObjective);
  }
}
