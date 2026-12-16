import { MUTATION_ERRORS, PAGE_INFO, PAST_EXAM_FIELDS, QUESTION_FIELDS, TEACHING_SCHEDULE_FIELDS } from "./fields.ts";

/** Fields shared by `StudentTodo` and `TodoList`. */
const TODO_SUMMARY_FIELDS = `
  id
  title
  subTitle
  todoType
  subject
  status
  understandingLevel
  teacherName
  expiredOn
  registeredAt
  completedAt
`;

const TODO_FIELDS = `
  ${TODO_SUMMARY_FIELDS}
  isFreetext
  memoFreetext
  memoQuestion
`;

export const TODO_DATES = `
  query TodoDates($studentId: ID!, $todoStartDate: ISO8601Date) {
    todoDatesByRegistrationDate(studentId: $studentId, todoStartDate: $todoStartDate) {
      oldestRegistrationDate
      todoRegistrationDates {
        registrationDate
        teacherNames
        totalHomeworkCount
        completedHomeworkCount
        totalPracticeCount
        completedPracticeCount
        totalNowCount
        completedNowCount
        totalNonClassCount
        completedNonClassCount
        totalSelfStudyingCount
        completedSelfStudyingCount
      }
    }
  }
`;

export const TODOS_BY_DATE = `
  query TodosByDate($studentId: ID!, $date: ISO8601Date!, $subject: SearchSubjectEnum) {
    todoListByRegistrationDate(studentId: $studentId, date: $date, subject: $subject) {
      ${TODO_SUMMARY_FIELDS}
      studentTeachingId
      studentTeaching {
        leapTeachingScheduleId
        leapTeachingSchedule {
          ${TEACHING_SCHEDULE_FIELDS}
        }
      }
    }
  }
`;

export const TODOS_BY_DEADLINE = `
  query TodosByDeadline(
    $studentId: ID!
    $subject: SearchSubjectEnum
    $understandingLevel: StudentTodoUnderstandingLevelEnum
    $incompleteFirst: Int!
    $incompleteAfter: String
    $completedFirst: Int!
    $completedAfter: String
  ) {
    todoListByExpiredDate(studentId: $studentId, subject: $subject, understandingLevel: $understandingLevel) {
      incompleteTodoList(first: $incompleteFirst, after: $incompleteAfter) {
        totalCount
        nodes {
          ${TODO_FIELDS}
        }
        ${PAGE_INFO}
      }
      completedTodoList(first: $completedFirst, after: $completedAfter) {
        totalCount
        nodes {
          ${TODO_FIELDS}
        }
        ${PAGE_INFO}
      }
    }
  }
`;

export const CREATE_TODO = `
  mutation CreateTodo($input: StudentCreateStudentFreetextTodoInput!) {
    studentCreateStudentFreetextTodo(input: $input) {
      studentTodo {
        ${TODO_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const UPDATE_TODO = `
  mutation UpdateTodo($input: StudentUpdateStudentTodoInput!) {
    studentUpdateStudentTodo(input: $input) {
      studentTodo {
        ${TODO_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const DELETE_TODO = `
  mutation DeleteTodo($input: DeleteStudentTodoInput!) {
    deleteStudentTodo(input: $input) {
      studentTodo {
        ${TODO_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const TODO = `
  query Todo($id: ID!) {
    studentGuardianStudentTodo(id: $id) {
      ${TODO_FIELDS}
      difficulty
      isExplanationIncluded
      isExternalMaterialAiTodo
      studentTeaching {
        id
        leapTeachingScheduleId
      }
      question {
        ${QUESTION_FIELDS}
      }
      pastExam {
        ${PAST_EXAM_FIELDS}
      }
    }
  }
`;

export const TODO_ANSWER_IMAGES = `
  query TodoAnswerImages($id: ID!) {
    studentGuardianStudentTodoAnswerImages(id: $id) {
      id
      isEnabled
      isExplanationIncluded
      answerImageUrls {
        image
        displayNumber
      }
    }
  }
`;

export const ADD_QUESTION_TODOS = `
  mutation AddQuestionTodos($input: StudentCreateStudentTodosInput!) {
    studentCreateStudentTodos(input: $input) {
      studentTodos {
        ${TODO_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;
