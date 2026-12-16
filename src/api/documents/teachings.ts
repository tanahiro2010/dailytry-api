import { MUTATION_ERRORS, SUBJECT_CATEGORY_FIELDS, TEACHING_SCHEDULE_FIELDS } from "./fields.ts";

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

const TEACHING_TODO_FIELDS = `
  id
  todoType
  title
  subTitle
  understandingLevel
  teacherName
  status
  expiredOn
  completedAt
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

export const TEACHING_REPORT = `
  query TeachingReport($studentId: ID!, $leapTeachingScheduleId: ID!) {
    viewer {
      releasedStudentTeaching(studentId: $studentId, leapTeachingScheduleId: $leapTeachingScheduleId) {
        leapTeachingScheduleId
        leapTeachingSchedule {
          ${TEACHING_SCHEDULE_FIELDS}
        }
        studentObjectiveLog {
          id
          contents
          dueOn
          subjectCategories {
            ${SUBJECT_CATEGORY_FIELDS}
          }
        }
        completedStudentTeachingReport {
          id
          title
          detail
          understandingLevel
          motivation
          nextTitle
          comment
          studentTeachingReportMemos {
            id
            memo
            thumbnail
          }
          summary {
            studentBehavior
            learningContent
            achievements
            growthAreas
            learningPlanProgress
            previousHomeworkFeedback
            exerciseAssignmentPurpose
          }
        }
        studentTodos(todoTypes: [NOW]) {
          ${TEACHING_TODO_FIELDS}
        }
      }
    }
  }
`;

export const SELF_STUDYING_REPORT = `
  query SelfStudyingReport($studentId: ID!, $leapTeachingScheduleId: ID!) {
    viewer {
      releasedStudentTeaching(studentId: $studentId, leapTeachingScheduleId: $leapTeachingScheduleId) {
        leapTeachingScheduleId
        leapTeachingSchedule {
          ${TEACHING_SCHEDULE_FIELDS}
        }
        completedStudentSelfStudyingReport {
          id
          target
          lastTarget
          lastTargetReview
          numberOfStudyDays
          averageDailyStudyMinutes
          studentSelfStudyingTasks {
            id
            isForObjective
            declaration
          }
          studentSelfStudyingTaskReviews {
            id
            studentSelfStudyingTaskId
            isForObjective
            declaration
            review
          }
        }
        studentTodos(todoTypes: [PRACTICE, HOMEWORK]) {
          ${TEACHING_TODO_FIELDS}
        }
      }
    }
  }
`;

export const TEACHING_AI_ANALYSIS = `
  query TeachingAiAnalysis($studentCode: ID!, $leapTeachingScheduleId: ID!) {
    studentTeachingAiAnalysis(studentCode: $studentCode, leapTeachingScheduleId: $leapTeachingScheduleId) {
      studentTeachingId
      lessonSummary {
        studentBehavior
        learningContent
        achievements
        growthAreas
        previousHomeworkFeedback
        status
        errorMessage
        createdAt
        updatedAt
      }
      exerciseRecord {
        exerciseAssignmentPurpose
        status
        errorMessage
        createdAt
        updatedAt
      }
    }
  }
`;

const TEACHING_OBJECTIVE_RESULT = `
  requireMonthlyCheck
  objectiveExpired
  studentTeaching {
    id
    studentObjectiveId
    studentObjectiveLogId
    leapTeachingScheduleId
  }
  ${MUTATION_ERRORS}
`;

export const REGISTER_TEACHING_OBJECTIVE = `
  mutation RegisterTeachingObjective($input: RegisterStudentTeachingInput!) {
    registerStudentTeaching(input: $input) {
      ${TEACHING_OBJECTIVE_RESULT}
    }
  }
`;

export const CHANGE_TEACHING_OBJECTIVE = `
  mutation ChangeTeachingObjective($input: ChangeStudentTeachingObjectiveInput!) {
    changeStudentTeachingObjective(input: $input) {
      ${TEACHING_OBJECTIVE_RESULT}
    }
  }
`;
