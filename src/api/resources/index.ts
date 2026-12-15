export type {
  AiAnswer,
  AiPollingOptions,
  AiStatus,
  AnalyzeMaterialOptions,
  ExternalMaterial,
  MaterialImage,
  MaterialSession,
  MaterialTodoOptions,
  QuestionAiOptions,
  QuestionHint,
  SimilarQuestionsForMaterial,
} from "./ai.ts";
export type { BookmarkedPastExams, BookmarkedQuestions, BookmarkedQuestionsOptions } from "./bookmarks.ts";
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
export type {
  PastExam,
  PastExamExplanations,
  PastExamFaculties,
  PastExamNameAndSubject,
  PastExamSchool,
  PastExamSearchOptions,
  PastExamSearchResult,
  RecentPastExam,
  UniversityExamCategory,
} from "./past-exams.ts";
export type { PrintOffice, PrintRequest, PrintResult } from "./print.ts";
export {
  unitHierarchy,
  type AdjacentQuestion,
  type Question,
  type QuestionAnswerImages,
  type QuestionFilters,
  type QuestionOnPage,
  type QuestionSearchOptions,
  type QuestionSearchResult,
  type RecentQuestion,
  type SearchGrades,
  type SearchHistoryEntry,
  type SearchScope,
  type SimilarQuestions,
  type Suggestions,
  type SuggestOptions,
  type Unit,
  type UnitHierarchy,
  type UnitsOptions,
} from "./questions.ts";
export type {
  RecentTextbook,
  Textbook,
  TextbookContents,
  TextbookImage,
  TextbookListOptions,
  TextbookPage,
  TextbookPurposeType,
} from "./textbooks.ts";
