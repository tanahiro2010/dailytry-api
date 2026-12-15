export type {
  Exam,
  ExamGrade,
  ExamInput,
  ExamResult,
  ExamResultInput,
  ExamSubjectCategory,
  OptionalSubjectInput,
} from "./exams.ts";
export type { Goal, GoalDetail, GoalInput } from "./goals.ts";
export type { Notification } from "./notifications.ts";
export type { Badge, Objective, ObjectiveDetail, ObjectiveInput, SubjectCategory } from "./objectives.ts";
export { CALENDAR_STATUS_DIVISIONS, type NextTeachingSchedule, type TeachingSchedule } from "./schedules.ts";
export type { CompletedTodoCountTerm, CompletedTodoTotals, StudyTimeTerm } from "./stats.ts";
export type { Dashboard, Student, Survey } from "./student.ts";
export type {
  LatestReleasedTeaching,
  ReleasedTeaching,
  SelfStudyingReport,
  SetTeachingObjectiveOptions,
  TeachingAiAnalysis,
  TeachingObjectiveResult,
  TeachingReport,
} from "./teachings.ts";
export type {
  AddQuestionTodosInput,
  Todo,
  TodoAnswerImages,
  TodoDates,
  TodoDetail,
  TodosByDeadline,
  TodosByDeadlineOptions,
  TodoWithTeaching,
} from "./todos.ts";
