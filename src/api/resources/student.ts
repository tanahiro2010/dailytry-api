import * as docs from "../documents/student.ts";
import type {
  DashboardQuery,
  DashboardVariables,
  StudentQuery,
  StudentVariables,
  SurveyQuery,
  SurveyVariables,
} from "../generated/operations.ts";
import { Resource } from "./resource.ts";

export type Student = NonNullable<StudentQuery["student"]>;
export type Dashboard = DashboardQuery;
export type Survey = NonNullable<SurveyQuery["studentSurvey"]>;

/** The logged-in student's profile and home screen. */
export class StudentResource extends Resource {
  /** Name, grade, school and other profile fields. */
  async get(): Promise<Student | null> {
    const data = await this.request<StudentQuery, StudentVariables>(docs.STUDENT, { studentId: this.studentId });
    return data.student;
  }

  /** Goals, objectives, totals and the next lesson, as shown on the home screen. */
  async dashboard(): Promise<Dashboard> {
    return this.request<DashboardQuery, DashboardVariables>(docs.DASHBOARD, {
      studentId: this.studentId,
      goalStatus: "CONTINUED",
      objectivesStatus: "CONTINUED",
    });
  }

  /** The survey the student is asked to answer, if any. */
  async survey(): Promise<Survey | null> {
    const data = await this.request<SurveyQuery, SurveyVariables>(docs.SURVEY, {});
    return data.studentSurvey;
  }
}
