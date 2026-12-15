import { MUTATION_ERRORS, SUBJECT_CATEGORY_FIELDS, TEACHING_SCHEDULE_FIELDS } from "./fields.ts";

const OBJECTIVE_FIELDS = `
  id
  contents
  dueOn
  isExpired
  achievedAt
  deletedAt
  isUpdatable
  teachingSpeed
  difficultyLevel
  homeworkLoad
  subjectCategories {
    ${SUBJECT_CATEGORY_FIELDS}
  }
  badge {
    code
    url
  }
`;

export const OBJECTIVES = `
  query Objectives($studentId: ID!, $status: StudentObjectiveStatusEnum!) {
    student(id: $studentId) {
      isStudentObjectiveCreatable
      studentObjectives(status: $status) {
        ${OBJECTIVE_FIELDS}
      }
    }
  }
`;

export const OBJECTIVE = `
  query Objective($studentId: ID!, $studentObjectiveId: ID!) {
    viewer {
      studentObjective(studentId: $studentId, studentObjectiveId: $studentObjectiveId) {
        ${OBJECTIVE_FIELDS}
        studentObjectiveOperationLogs {
          id
          createdAt
          operation
          operatorName
        }
        releasedStudentTeachings {
          leapTeachingScheduleId
          leapTeachingSchedule {
            ${TEACHING_SCHEDULE_FIELDS}
          }
          completedStudentTeachingReport {
            id
            title
          }
        }
      }
    }
  }
`;

export const SUBJECT_CATEGORIES = `
  query SubjectCategories {
    subjectCategories {
      ${SUBJECT_CATEGORY_FIELDS}
    }
  }
`;

export const BADGES = `
  query Badges {
    badges {
      code
      url
    }
  }
`;

export const CREATE_OBJECTIVE = `
  mutation CreateObjective($input: RegisterStudentObjectiveInput!) {
    registerStudentObjective(input: $input) {
      studentObjective {
        ${OBJECTIVE_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const UPDATE_OBJECTIVE = `
  mutation UpdateObjective($input: UpdateStudentObjectiveInput!) {
    updateStudentObjective(input: $input) {
      studentObjective {
        ${OBJECTIVE_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const DELETE_OBJECTIVE = `
  mutation DeleteObjective($input: DeleteStudentObjectiveInput!) {
    deleteStudentObjective(input: $input) {
      studentObjective {
        ${OBJECTIVE_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

/** Records progress. Passing a badge marks the objective as achieved. */
export const RECORD_OBJECTIVE_PROGRESS = `
  mutation RecordObjectiveProgress($input: RecordProgressOnStudentObjectiveInput!) {
    recordProgressOnStudentObjective(input: $input) {
      studentObjective {
        ${OBJECTIVE_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;
