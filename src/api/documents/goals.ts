import { MUTATION_ERRORS } from "./fields.ts";

const GOAL_FIELDS = `
  id
  contents
  dueOn
  achievedAt
  isExpired
`;

export const GOALS = `
  query Goals($studentId: ID!, $status: StudentGoalStatusEnum!) {
    student(id: $studentId) {
      isStudentGoalCreatable
      studentGoals(status: $status) {
        ${GOAL_FIELDS}
      }
    }
  }
`;

export const GOAL = `
  query Goal($studentId: ID!, $studentGoalId: ID!) {
    viewer {
      studentGoal(studentId: $studentId, studentGoalId: $studentGoalId) {
        ${GOAL_FIELDS}
        isUpdatable
        studentGoalOperationLogs {
          id
          createdAt
          operation
          operatorName
        }
      }
    }
  }
`;

export const CREATE_GOAL = `
  mutation CreateGoal($input: RegisterStudentGoalInput!) {
    registerStudentGoal(input: $input) {
      studentGoal {
        ${GOAL_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const UPDATE_GOAL = `
  mutation UpdateGoal($input: UpdateStudentGoalInput!) {
    updateStudentGoal(input: $input) {
      studentGoal {
        ${GOAL_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const ACHIEVE_GOAL = `
  mutation AchieveGoal($input: AchieveStudentGoalInput!) {
    achieveStudentGoal(input: $input) {
      studentGoal {
        ${GOAL_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;
