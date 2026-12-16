import * as docs from "../documents/exams.ts";
import type {
  CopyExamResultsMutation,
  CopyExamResultsVariables,
  CreateExamResultMutation,
  CreateExamResultVariables,
  CreateExamsMutation,
  CreateExamsVariables,
  CurrentExamsQuery,
  CurrentExamsVariables,
  DeleteExamMutation,
  DeleteExamResultMutation,
  DeleteExamResultVariables,
  DeleteExamVariables,
  ExamGradesQuery,
  ExamGradesVariables,
  ExamsQuery,
  ExamsVariables,
  SetOptionalSubjectsMutation,
  SetOptionalSubjectsVariables,
  UpdateExamMutation,
  UpdateExamResultMutation,
  UpdateExamResultVariables,
  UpdateExamVariables,
} from "../generated/operations.ts";
import type { StudentExamKindEnum } from "../generated/schema.ts";
import { mutationResult, Resource, throwIfMutationFailed } from "./resource.ts";

export type Exam = ExamsQuery["viewer"]["studentExams"][number];
export type ExamResult = Exam["studentExamResults"][number];
export type ExamGrade = ExamGradesQuery["examGradeSelections"][number];
export type ExamSubjectCategory = ExamsQuery["viewer"]["studentSubjectCategorySelections"][number];

export type ExamInput = {
  kind: StudentExamKindEnum;
  name: string;
  /** Year and month the exam is held. Use these or `startedOn` / `endedOn`. */
  examinedYear?: number;
  /** 1-12 */
  examinedMonth?: number;
  /** `YYYY-MM-DD` */
  startedOn?: string;
  /** `YYYY-MM-DD` */
  endedOn?: string;
};

export type ExamResultInput = {
  /** A subject category ID from `list()`'s `subjectCategories`. */
  subjectCategoryId: string;
  /** A subject within the category. */
  subjectId?: string;
  /** A subject the student added with `setOptionalSubjects()`. */
  studentOptionalSubjectId?: string;
  score: number;
  maxScore: number;
  /** Self-review of preparation (準備). */
  preparationReview?: number;
  /** Self-review of how it went (手応え). */
  responseReview?: number;
  /** Self-review of careless mistakes (ケアレスミス). */
  carelessMistakeReview?: number;
  /** Satisfaction (満足度). */
  satisfaction?: number;
};

export type OptionalSubjectInput = {
  /** Set to update an existing optional subject; omit to add one. */
  id?: string;
  subjectCategoryId: string;
  name: string;
};

/** Exam schedule and results (テスト). */
export class ExamsResource extends Resource {
  /** Grades that exams can be registered for. Pass `code` to `list()` and `create()`. */
  async grades(): Promise<ExamGrade[]> {
    const data = await this.request<ExamGradesQuery, ExamGradesVariables>(docs.EXAM_GRADES, {});
    return data.examGradeSelections;
  }

  /** Exams for the student's current grade. */
  async current(): Promise<{ gradeCode: string | null; exams: Exam[] }> {
    const { viewer } = await this.request<CurrentExamsQuery, CurrentExamsVariables>(docs.CURRENT_EXAMS, {});
    if (viewer.__typename !== "LoginStudent" || !viewer.student) return { gradeCode: null, exams: [] };
    return { gradeCode: viewer.student.gradeCode, exams: viewer.student.currentStudentExams };
  }

  /** Exams for a grade, and the subject categories results can be recorded for. */
  async list(gradeCode: string): Promise<{ exams: Exam[]; subjectCategories: ExamSubjectCategory[] }> {
    const { viewer } = await this.request<ExamsQuery, ExamsVariables>(docs.EXAMS, {
      studentId: this.studentId,
      gradeCode,
    });
    return { exams: viewer.studentExams, subjectCategories: viewer.studentSubjectCategorySelections };
  }

  /** Registers one or more exams for a grade. */
  async create(gradeCode: string, exams: ExamInput[]): Promise<Exam[]> {
    const data = await this.request<CreateExamsMutation, CreateExamsVariables>(docs.CREATE_EXAMS, {
      input: { studentId: this.studentId, gradeCode, studentExamAttributes: exams.map(toExamFields) },
    });
    throwIfMutationFailed(data.bulkRegisterStudentExams);
    return data.bulkRegisterStudentExams.studentExams ?? [];
  }

  async update(examId: string, gradeCode: string, exam: ExamInput): Promise<Exam> {
    const data = await this.request<UpdateExamMutation, UpdateExamVariables>(docs.UPDATE_EXAM, {
      input: { studentId: this.studentId, studentExamId: examId, gradeCode, ...toExamFields(exam) },
    });
    return mutationResult(data.updateStudentExam, data.updateStudentExam.studentExam);
  }

  async delete(examId: string): Promise<Exam> {
    const data = await this.request<DeleteExamMutation, DeleteExamVariables>(docs.DELETE_EXAM, {
      input: { studentId: this.studentId, studentExamId: examId },
    });
    return mutationResult(data.deleteStudentExam, data.deleteStudentExam.studentExam);
  }

  /** Records the result of one subject in an exam. */
  async createResult(examId: string, result: ExamResultInput): Promise<ExamResult> {
    const data = await this.request<CreateExamResultMutation, CreateExamResultVariables>(docs.CREATE_EXAM_RESULT, {
      input: { studentId: this.studentId, studentExamId: examId, ...result },
    });
    return mutationResult(data.registerStudentExamResult, data.registerStudentExamResult.studentExamResult);
  }

  async updateResult(resultId: string, result: ExamResultInput): Promise<ExamResult> {
    const data = await this.request<UpdateExamResultMutation, UpdateExamResultVariables>(docs.UPDATE_EXAM_RESULT, {
      input: { studentId: this.studentId, studentExamResultId: resultId, ...result },
    });
    return mutationResult(data.updateStudentExamResult, data.updateStudentExamResult.studentExamResult);
  }

  async deleteResult(resultId: string): Promise<ExamResult> {
    const data = await this.request<DeleteExamResultMutation, DeleteExamResultVariables>(docs.DELETE_EXAM_RESULT, {
      input: { studentId: this.studentId, studentExamResultId: resultId },
    });
    return mutationResult(data.deleteStudentExamResult, data.deleteStudentExamResult.studentExamResult);
  }

  /** Copies every result of `fromExamId` into `toExamId`. */
  async copyResults(fromExamId: string, toExamId: string): Promise<ExamResult[]> {
    const data = await this.request<CopyExamResultsMutation, CopyExamResultsVariables>(docs.COPY_EXAM_RESULTS, {
      input: { studentId: this.studentId, studentExamId: toExamId, originalStudentExamId: fromExamId },
    });
    throwIfMutationFailed(data.bulkCopyStudentExamResults);
    return data.bulkCopyStudentExamResults.studentExamResults ?? [];
  }

  /** Adds or renames the student's own subjects within subject categories, for a grade. */
  async setOptionalSubjects(gradeCode: string, subjects: OptionalSubjectInput[]): Promise<ExamSubjectCategory[]> {
    const data = await this.request<SetOptionalSubjectsMutation, SetOptionalSubjectsVariables>(
      docs.SET_OPTIONAL_SUBJECTS,
      { input: { studentId: this.studentId, gradeCode, studentOptionalSubjectAttributes: subjects } },
    );
    throwIfMutationFailed(data.bulkUpsertStudentOptionalSubjects);
    return data.bulkUpsertStudentOptionalSubjects.studentSubjectCategorySelections ?? [];
  }
}

function toExamFields(exam: ExamInput) {
  return {
    kind: exam.kind,
    name: exam.name,
    examinedOnY: exam.examinedYear,
    examinedOnM: exam.examinedMonth,
    startedOn: exam.startedOn,
    endedOn: exam.endedOn,
  };
}
