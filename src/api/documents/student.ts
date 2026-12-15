import { TEACHING_SCHEDULE_FIELDS } from "./fields.ts";

export const STUDENT = `
  query Student($studentId: ID!) {
    student(id: $studentId) {
      id
      lastName
      firstName
      fullName
      nameKana
      gradeCode
      gradeName
      schoolCode
      schoolName
      serviceType
      hasThisMonthNoReport
      hasInProgressStudentProblem
    }
  }
`;

export const DASHBOARD = `
  query Dashboard(
    $studentId: ID!
    $goalStatus: StudentGoalStatusEnum!
    $objectivesStatus: StudentObjectiveStatusEnum!
  ) {
    student(id: $studentId) {
      achievedStudentGoalCount
      achievedStudentObjectiveCount
      totalStudyTime
      totalCompletedTodoCount
      studentGoals(status: $goalStatus) {
        id
        contents
        dueOn
        achievedAt
        isExpired
      }
      studentObjectives(status: $objectivesStatus) {
        id
        contents
        dueOn
        badge {
          url
        }
        subjectCategories {
          id
          name
          color
        }
        achievedAt
      }
    }
    studentNextStudentTeachingSchedule {
      leapTeachingSchedule {
        ${TEACHING_SCHEDULE_FIELDS}
      }
    }
  }
`;

export const SURVEY = `
  query Survey {
    studentSurvey {
      id
      url
      studentSurveyTeachers {
        id
        teacherCode
        teacherName
      }
    }
  }
`;
