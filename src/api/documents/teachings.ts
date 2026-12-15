import { TEACHING_SCHEDULE_FIELDS } from "./fields.ts";

const RELEASED_TEACHING_FIELDS = `
  leapTeachingScheduleId
  leapTeachingSchedule {
    ${TEACHING_SCHEDULE_FIELDS}
  }
  studentObjectiveLog {
    id
    contents
  }
  completedStudentTeachingReport {
    id
    title
  }
`;

export const RELEASED_TEACHINGS = `
  query ReleasedTeachings($studentId: ID!, $year: Int!, $month: Int!) {
    student(id: $studentId) {
      releasedStudentTeachings(year: $year, month: $month) {
        ${RELEASED_TEACHING_FIELDS}
      }
    }
  }
`;

export const LATEST_RELEASED_TEACHINGS = `
  query LatestReleasedTeachings($studentId: ID!) {
    student(id: $studentId) {
      latestReleasedStudentTeachings {
        ${RELEASED_TEACHING_FIELDS}
        isReleased
        studentTeachingScore {
          score
        }
      }
    }
  }
`;
