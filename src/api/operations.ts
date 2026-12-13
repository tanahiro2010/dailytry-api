/**
 * GraphQL documents used by `DailyTryClient`, taken from the DAILY TRY web app.
 * Every document is validated against schema/schema.json in tests.
 */

import type { MutationErrorEntry } from "./errors.ts";
import type {
  SearchSubjectEnum,
  StudentTodoStatusEnum,
  StudentTodoTypeEnum,
  StudentTodoUnderstandingLevelEnum,
} from "./generated/schema.ts";

const MUTATION_ERRORS = `
  errors {
    name
    type
    message
  }
`;

const PAGE_INFO = `
  pageInfo {
    startCursor
    endCursor
    hasNextPage
    hasPreviousPage
  }
`;

export type PageInfo = {
  startCursor: string | null;
  endCursor: string | null;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type Connection<TNode> = {
  totalCount: number;
  nodes: Array<TNode | null>;
  pageInfo: PageInfo;
};

// ---------------------------------------------------------------------------
// Session

export const LOGOUT = `
  mutation logout {
    logout {
      ${MUTATION_ERRORS}
    }
  }
`;

export type LogoutResult = { logout: { errors: MutationErrorEntry[] } };

export const UPDATE_STUDENT_PASSWORD = `
  mutation updateStudentPassword($input: UpdateStudentPasswordInput!) {
    updateStudentPassword(input: $input) {
      token
      ${MUTATION_ERRORS}
    }
  }
`;

export type UpdateStudentPasswordResult = {
  updateStudentPassword: { token: string | null; errors: MutationErrorEntry[] };
};

// ---------------------------------------------------------------------------
// Student profile and dashboard

export const STUDENT = `
  query student($studentId: ID!) {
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

export type Student = {
  id: string;
  lastName: string;
  firstName: string;
  fullName: string;
  nameKana: string | null;
  gradeCode: string;
  gradeName: string;
  schoolCode: string | null;
  schoolName: string | null;
  serviceType: string | null;
  hasThisMonthNoReport: boolean;
  hasInProgressStudentProblem: boolean | null;
};

export type StudentResult = { student: Student | null };

export const STUDENT_DASHBOARD = `
  query StudentDashboardHeader(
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
        teachingStartedAt
        teachingEndedAt
        teacherName
      }
    }
  }
`;

export type TeachingSchedule = {
  teachingStartedAt: string;
  teachingEndedAt: string;
  teacherName: string;
};

export type StudentDashboardResult = {
  student: {
    achievedStudentGoalCount: number;
    achievedStudentObjectiveCount: number;
    totalStudyTime: number;
    totalCompletedTodoCount: number;
    studentGoals: Array<{
      id: string;
      contents: string;
      dueOn: string;
      achievedAt: string | null;
      isExpired: boolean;
    }>;
    studentObjectives: Array<{
      id: string;
      contents: string;
      dueOn: string;
      badge: { url: string } | null;
      subjectCategories: Array<{ id: string; name: string; color: string }>;
      achievedAt: string | null;
    }>;
  } | null;
  studentNextStudentTeachingSchedule: {
    leapTeachingSchedule: TeachingSchedule | null;
  } | null;
};

// ---------------------------------------------------------------------------
// Notifications

export const VIEWER_NOTIFICATIONS = `
  query ViewerNotifications {
    viewer {
      __typename
      ... on LoginStudent {
        lastNotificationViewedAt
        notifications {
          datetime
          title
          body
        }
      }
    }
  }
`;

export type Notification = {
  datetime: string;
  title: string;
  body: string;
};

export type ViewerNotificationsResult = {
  viewer: {
    __typename: string;
    lastNotificationViewedAt?: string | null;
    notifications?: Notification[];
  };
};

export const UPDATE_LAST_NOTIFICATION_VIEWED_AT = `
  mutation UpdateLastNotificationViewedAt {
    updateLastNotificationViewedAt(input: {}) {
      lastNotificationViewedAt
      ${MUTATION_ERRORS}
    }
  }
`;

export type UpdateLastNotificationViewedAtResult = {
  updateLastNotificationViewedAt: {
    lastNotificationViewedAt: string | null;
    errors: MutationErrorEntry[];
  };
};

// ---------------------------------------------------------------------------
// Todos ("やること")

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

export type TodoSummary = {
  id: string;
  title: string;
  subTitle: string | null;
  todoType: StudentTodoTypeEnum;
  subject: SearchSubjectEnum;
  status: StudentTodoStatusEnum;
  understandingLevel: StudentTodoUnderstandingLevelEnum | null;
  teacherName: string | null;
  expiredOn: string;
  registeredAt: string;
  completedAt: string | null;
};

export type Todo = TodoSummary & {
  isFreetext: boolean;
  memoFreetext: string | null;
  memoQuestion: string | null;
};

export const TODO_DATES_BY_REGISTRATION_DATE = `
  query TodoDatesByRegistrationDate($studentId: ID!, $todoStartDate: ISO8601Date) {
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

export type TodoRegistrationDate = {
  registrationDate: string;
  teacherNames: string[] | null;
  totalHomeworkCount: number;
  completedHomeworkCount: number;
  totalPracticeCount: number;
  completedPracticeCount: number;
  totalNowCount: number;
  completedNowCount: number;
  totalNonClassCount: number;
  completedNonClassCount: number;
  totalSelfStudyingCount: number;
  completedSelfStudyingCount: number;
};

export type TodoDatesByRegistrationDateResult = {
  todoDatesByRegistrationDate: {
    oldestRegistrationDate: string | null;
    todoRegistrationDates: TodoRegistrationDate[];
  };
};

export const TODO_LIST_BY_REGISTRATION_DATE = `
  query TodoListByRegistrationDate($studentId: ID!, $date: ISO8601Date!, $subject: SearchSubjectEnum) {
    todoListByRegistrationDate(studentId: $studentId, date: $date, subject: $subject) {
      ${TODO_SUMMARY_FIELDS}
      studentTeachingId
      studentTeaching {
        leapTeachingScheduleId
        leapTeachingSchedule {
          teachingStartedAt
          teachingEndedAt
          teacherName
        }
      }
    }
  }
`;

export type TodoWithTeaching = TodoSummary & {
  studentTeachingId: string | null;
  studentTeaching: {
    leapTeachingScheduleId: string;
    leapTeachingSchedule: TeachingSchedule;
  } | null;
};

export type TodoListByRegistrationDateResult = {
  todoListByRegistrationDate: TodoWithTeaching[];
};

export const TODO_LIST_BY_EXPIRED_DATE = `
  query TodoListByExpiredDate(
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

export type TodoListByExpiredDateResult = {
  todoListByExpiredDate: {
    incompleteTodoList: Connection<Todo>;
    completedTodoList: Connection<Todo>;
  };
};

export const STUDENT_CREATE_FREETEXT_TODO = `
  mutation StudentCreateStudentFreetextTodo($input: StudentCreateStudentFreetextTodoInput!) {
    studentCreateStudentFreetextTodo(input: $input) {
      studentTodo {
        ${TODO_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export type StudentCreateFreetextTodoResult = {
  studentCreateStudentFreetextTodo: { studentTodo: Todo | null; errors: MutationErrorEntry[] };
};

export const STUDENT_UPDATE_TODO = `
  mutation studentUpdateStudentTodo($input: StudentUpdateStudentTodoInput!) {
    studentUpdateStudentTodo(input: $input) {
      studentTodo {
        ${TODO_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export type StudentUpdateTodoResult = {
  studentUpdateStudentTodo: { studentTodo: Todo | null; errors: MutationErrorEntry[] };
};

export const DELETE_STUDENT_TODO = `
  mutation deleteStudentTodo($input: DeleteStudentTodoInput!) {
    deleteStudentTodo(input: $input) {
      studentTodo {
        ${TODO_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export type DeleteStudentTodoResult = {
  deleteStudentTodo: { studentTodo: Todo | null; errors: MutationErrorEntry[] };
};

// ---------------------------------------------------------------------------
// Study time

export const STUDY_TIME = `
  query studyTime($studentId: ID!) {
    student(id: $studentId) {
      totalStudyTime
      monthlyStudyTimeList {
        termStartedOn
        teachingTotalTime
        selfStudyingTotalTime
      }
    }
  }
`;

export type StudyTimeTerm = {
  termStartedOn: string;
  teachingTotalTime: number;
  selfStudyingTotalTime: number;
};

export type StudyTimeResult = {
  student: { totalStudyTime: number; monthlyStudyTimeList: StudyTimeTerm[] } | null;
};

export const STUDY_TIME_ANNUAL_SUMMARIES = `
  query studyTimeAnnualSummaries($studentId: ID!, $semiAnnualFlg: Boolean!) {
    studyTimeAnnualSummaries(studentId: $studentId, semiAnnualFlg: $semiAnnualFlg) {
      termStartedOn
      teachingTotalTime
      selfStudyingTotalTime
    }
  }
`;

export type StudyTimeAnnualSummariesResult = { studyTimeAnnualSummaries: StudyTimeTerm[] };

// ---------------------------------------------------------------------------
// Teachings (授業レポート)

const RELEASED_TEACHING_FIELDS = `
  leapTeachingScheduleId
  leapTeachingSchedule {
    teachingStartedAt
    teachingEndedAt
    teacherName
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

export type ReleasedTeaching = {
  leapTeachingScheduleId: string;
  leapTeachingSchedule: TeachingSchedule;
  studentObjectiveLog: { id: string; contents: string };
  completedStudentTeachingReport: { id: string; title: string } | null;
};

export const RELEASED_STUDENT_TEACHINGS = `
  query releasedStudentTeachings($studentId: ID!, $year: Int!, $month: Int!) {
    student(id: $studentId) {
      releasedStudentTeachings(year: $year, month: $month) {
        ${RELEASED_TEACHING_FIELDS}
      }
    }
  }
`;

export type ReleasedStudentTeachingsResult = {
  student: { releasedStudentTeachings: ReleasedTeaching[] } | null;
};

export const LATEST_RELEASED_STUDENT_TEACHINGS = `
  query latestReleasedStudentTeachings($studentId: ID!) {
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

export type LatestReleasedTeaching = ReleasedTeaching & {
  isReleased: boolean;
  studentTeachingScore: { score: number };
};

export type LatestReleasedStudentTeachingsResult = {
  student: { latestReleasedStudentTeachings: LatestReleasedTeaching[] } | null;
};
