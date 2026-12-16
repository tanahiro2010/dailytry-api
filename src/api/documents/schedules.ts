import { SUBJECT_CATEGORY_FIELDS, TEACHING_SCHEDULE_FIELDS } from "./fields.ts";

export const TEACHING_SCHEDULES = `
  query TeachingSchedules($studentId: ID!, $year: Int!, $month: Int!, $statusDivisions: [String!]) {
    student(id: $studentId) {
      studentTeachingSchedules(year: $year, month: $month, statusDivisions: $statusDivisions) {
        allStudentTeachingSchedules {
          leapTeachingScheduleId
          isReleased
          releasedAt
          leapTeachingSchedule {
            ${TEACHING_SCHEDULE_FIELDS}
            teachingScheduleStatusDivision
            zoomMeetingJoinUrl
            zoomMeetingId
            zoomMeetingPassword
            zoomMeetingLinkStatusMessage
            zoomRecordings {
              playUrl
              recordingStartedAt
              recordingEndedAt
            }
          }
          studentObjectiveLog {
            id
            contents
            dueOn
            achievedAt
            isExpired
            subjectCategories {
              ${SUBJECT_CATEGORY_FIELDS}
            }
          }
          studentTeachingReport {
            isCompleted
            title
          }
          studentSelfStudyingReport {
            isCompleted
          }
        }
      }
    }
  }
`;

export const NEXT_TEACHING_SCHEDULE = `
  query NextTeachingSchedule {
    studentNextStudentTeachingSchedule {
      leapTeachingSchedule {
        ${TEACHING_SCHEDULE_FIELDS}
        teachingScheduleStatusDivision
        zoomMeetingJoinUrl
        zoomMeetingId
        zoomMeetingPassword
      }
    }
  }
`;
