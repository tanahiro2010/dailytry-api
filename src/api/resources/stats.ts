import * as docs from "../documents/stats.ts";
import type {
  CompletedTodoCountsQuery,
  CompletedTodoCountsVariables,
  CompletedTodoCountSummariesQuery,
  CompletedTodoCountSummariesVariables,
  StudyTimeQuery,
  StudyTimeSummariesQuery,
  StudyTimeSummariesVariables,
  StudyTimeVariables,
} from "../generated/operations.ts";
import { Resource } from "./resource.ts";

export type StudyTimeTerm = StudyTimeSummariesQuery["studyTimeAnnualSummaries"][number];
export type CompletedTodoCountTerm = CompletedTodoCountSummariesQuery["annuallyCompletedTodoCountList"][number];
export type CompletedTodoTotals = CompletedTodoCountsQuery["completedTodoTotalSummary"];

/** Study time and completed todo counts, as shown on the "がんばったこと" screens. */
export class StatsResource extends Resource {
  /** Total study time and the monthly breakdown (lessons and self-study). */
  async studyTime(): Promise<{ total: number; monthly: StudyTimeTerm[] }> {
    const data = await this.request<StudyTimeQuery, StudyTimeVariables>(docs.STUDY_TIME, { studentId: this.studentId });
    return { total: data.student?.totalStudyTime ?? 0, monthly: data.student?.monthlyStudyTimeList ?? [] };
  }

  /** Study time per year, or per half year when `semiAnnual` is true. */
  async studyTimeSummaries(semiAnnual = false): Promise<StudyTimeTerm[]> {
    const data = await this.request<StudyTimeSummariesQuery, StudyTimeSummariesVariables>(docs.STUDY_TIME_SUMMARIES, {
      studentId: this.studentId,
      semiAnnualFlg: semiAnnual,
    });
    return data.studyTimeAnnualSummaries;
  }

  /** Completed todo counts: the overall total, totals by type, and a monthly breakdown by type, subject and understanding. */
  async completedTodos(): Promise<{ total: number; totals: CompletedTodoTotals; monthly: CompletedTodoCountTerm[] }> {
    const data = await this.request<CompletedTodoCountsQuery, CompletedTodoCountsVariables>(docs.COMPLETED_TODO_COUNTS, {
      studentId: this.studentId,
    });
    return {
      total: data.student?.totalCompletedTodoCount ?? 0,
      totals: data.completedTodoTotalSummary,
      monthly: data.student?.monthlyCompletedTodoCountList ?? [],
    };
  }

  /** Completed todo counts per year, or per half year when `semiAnnual` is true. */
  async completedTodoSummaries(semiAnnual = false): Promise<CompletedTodoCountTerm[]> {
    const data = await this.request<CompletedTodoCountSummariesQuery, CompletedTodoCountSummariesVariables>(
      docs.COMPLETED_TODO_COUNT_SUMMARIES,
      { studentId: this.studentId, semiAnnualFlg: semiAnnual },
    );
    return data.annuallyCompletedTodoCountList;
  }
}
