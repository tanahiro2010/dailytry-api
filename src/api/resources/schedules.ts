import * as docs from "../documents/schedules.ts";
import type {
  NextTeachingScheduleQuery,
  NextTeachingScheduleVariables,
  TeachingSchedulesQuery,
  TeachingSchedulesVariables,
} from "../generated/operations.ts";
import { Resource } from "./resource.ts";

export type TeachingSchedule = NonNullable<
  TeachingSchedulesQuery["student"]
>["studentTeachingSchedules"]["allStudentTeachingSchedules"][number];

export type NextTeachingSchedule = NonNullable<
  NonNullable<NextTeachingScheduleQuery["studentNextStudentTeachingSchedule"]>["leapTeachingSchedule"]
>;

/** The status codes the web app's calendar asks for. What each code means is not documented. */
export const CALENDAR_STATUS_DIVISIONS = ["00", "01", "02", "03", "04", "05"];

/** Lesson schedule (授業予定), as shown on the calendar page. */
export class SchedulesResource extends Resource {
  /**
   * Lessons in a month (`month` is 1-12), with times, teacher, Zoom details and report status.
   * `statusDivisions` defaults to the codes the web app's calendar uses.
   */
  async list(year: number, month: number, statusDivisions: string[] = CALENDAR_STATUS_DIVISIONS): Promise<TeachingSchedule[]> {
    const data = await this.request<TeachingSchedulesQuery, TeachingSchedulesVariables>(docs.TEACHING_SCHEDULES, {
      studentId: this.studentId,
      year,
      month,
      statusDivisions,
    });
    return data.student?.studentTeachingSchedules.allStudentTeachingSchedules ?? [];
  }

  /** The next lesson, or null when none is scheduled. */
  async next(): Promise<NextTeachingSchedule | null> {
    const data = await this.request<NextTeachingScheduleQuery, NextTeachingScheduleVariables>(
      docs.NEXT_TEACHING_SCHEDULE,
      {},
    );
    return data.studentNextStudentTeachingSchedule?.leapTeachingSchedule ?? null;
  }
}
