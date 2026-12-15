import * as docs from "../documents/past-exams.ts";
import type {
  CommonTestCoursesQuery,
  CommonTestCoursesVariables,
  PastExamExplanationsQuery,
  PastExamExplanationsVariables,
  PastExamFacultiesQuery,
  PastExamFacultiesVariables,
  PastExamNamesAndSubjectsQuery,
  PastExamNamesAndSubjectsVariables,
  PastExamSchoolsQuery,
  PastExamSchoolsVariables,
  PastExamsQuery,
  PastExamsVariables,
  PastExamYearsQuery,
  PastExamYearsVariables,
  RecentPastExamsQuery,
  RecentPastExamsVariables,
  SearchPastExamsQuery,
  SearchPastExamsVariables,
  UniversityExamCategoriesQuery,
  UniversityExamCategoriesVariables,
} from "../generated/operations.ts";
import type {
  CommonTestCourseEnum,
  SchoolTypeEnum,
  SearchSubjectEnum,
  UniversityIndividualCourseEnum,
} from "../generated/schema.ts";
import { Resource } from "./resource.ts";

export type PastExamSchool = PastExamSchoolsQuery["pastExamSchools"][number];
export type PastExam = PastExamsQuery["pastExams"][number];
export type PastExamSearchResult = SearchPastExamsQuery["searchPastExams"];
export type PastExamExplanations = PastExamExplanationsQuery["searchPastExamExplanationImages"];
export type PastExamNameAndSubject = PastExamNamesAndSubjectsQuery["examNamesAndSubjects"][number];
export type PastExamFaculties = PastExamFacultiesQuery["examYearFaculties"][number];
export type UniversityExamCategory = UniversityExamCategoriesQuery["examCategoryUniversityIndividualCourses"][number];
export type RecentPastExam = RecentPastExamsQuery["viewPastExamHistories"][number];

/**
 * Conditions for past exam search. Identify the school by its code:
 * `codeEisyun` for high schools, `codeObunsha` for universities (both are on `schools()` results).
 */
export type PastExamSearchOptions = {
  codeObunsha?: string;
  codeEisyun?: string;
  examYear?: number;
  subject?: SearchSubjectEnum;
  /** For individual university exams. */
  universityIndividualCourse?: UniversityIndividualCourseEnum;
  /** For the common test (共通テスト). */
  commonTestCourse?: CommonTestCourseEnum;
  schoolFacultyName?: string;
  schoolDepartmentName?: string;
  examName?: string;
  first?: number;
  after?: string;
};

/**
 * Past exams (過去問) for high school entrance exams, the common test and individual university exams.
 *
 * A typical search narrows down step by step: `schools()` → `years()` → the exam names, faculties or courses
 * for that year → `search()`.
 */
export class PastExamsResource extends Resource {
  /**
   * Schools with past exams. For the common test itself, pass `isCommonTest: true`
   * (with `HIGH_SCHOOL` for prefectural tests or `UNIVERSITY` for the university common test).
   */
  async schools(schoolType?: SchoolTypeEnum, options: { isCommonTest?: boolean } = {}): Promise<PastExamSchool[]> {
    const data = await this.request<PastExamSchoolsQuery, PastExamSchoolsVariables>(docs.PAST_EXAM_SCHOOLS, {
      schoolType,
      isCommonTest: options.isCommonTest,
    });
    return data.pastExamSchools;
  }

  /** Years that have past exams for a school. */
  async years(schoolId: string): Promise<number[]> {
    const data = await this.request<PastExamYearsQuery, PastExamYearsVariables>(docs.PAST_EXAM_YEARS, { schoolId });
    return data.examYears.examYears;
  }

  /** Exam names and subjects for a high school in a year. */
  async examNamesAndSubjects(schoolId: string, examYear: number): Promise<PastExamNameAndSubject[]> {
    const data = await this.request<PastExamNamesAndSubjectsQuery, PastExamNamesAndSubjectsVariables>(
      docs.PAST_EXAM_NAMES_AND_SUBJECTS,
      { schoolId, examYear },
    );
    return data.examNamesAndSubjects;
  }

  /** Faculties of a university, per year. */
  async faculties(schoolId: string): Promise<PastExamFaculties[]> {
    const data = await this.request<PastExamFacultiesQuery, PastExamFacultiesVariables>(docs.PAST_EXAM_FACULTIES, {
      schoolId,
    });
    return data.examYearFaculties;
  }

  /** Exam types and their subjects for a university faculty in a year. */
  async universityExamCategories(
    schoolId: string,
    examYear: number,
    schoolFacultyName: string,
  ): Promise<UniversityExamCategory[]> {
    const data = await this.request<UniversityExamCategoriesQuery, UniversityExamCategoriesVariables>(
      docs.UNIVERSITY_EXAM_CATEGORIES,
      { schoolId, examYear, schoolFacultyName },
    );
    return data.examCategoryUniversityIndividualCourses;
  }

  /** Courses of the common test in a year. */
  async commonTestCourses(schoolId: string, examYear?: number): Promise<CommonTestCourseEnum[]> {
    const data = await this.request<CommonTestCoursesQuery, CommonTestCoursesVariables>(docs.COMMON_TEST_COURSES, {
      schoolId,
      examYear,
    });
    return data.commonTestCourses.commonTestCourses;
  }

  /** Past exam problems, with the student's understanding level and whether each is already a todo. */
  async search(options: PastExamSearchOptions): Promise<PastExamSearchResult> {
    const data = await this.request<SearchPastExamsQuery, SearchPastExamsVariables>(docs.SEARCH_PAST_EXAMS, {
      ...options,
      first: options.first ?? 20,
    });
    return data.searchPastExams;
  }

  /** Past exam problems with their explanation (解説) images. */
  async explanations(options: PastExamSearchOptions): Promise<PastExamExplanations> {
    const data = await this.request<PastExamExplanationsQuery, PastExamExplanationsVariables>(
      docs.PAST_EXAM_EXPLANATIONS,
      { ...options, first: options.first ?? 20 },
    );
    return data.searchPastExamExplanationImages;
  }

  async get(pastExamIds: string[]): Promise<PastExam[]> {
    const data = await this.request<PastExamsQuery, PastExamsVariables>(docs.PAST_EXAMS, { pastExamIds });
    return data.pastExams;
  }

  /** Recently viewed past exam problems. */
  async recent(): Promise<RecentPastExam[]> {
    const data = await this.request<RecentPastExamsQuery, RecentPastExamsVariables>(docs.RECENT_PAST_EXAMS, {});
    return data.viewPastExamHistories;
  }
}
