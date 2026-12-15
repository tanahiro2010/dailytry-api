import * as docs from "../documents/questions.ts";
import type {
  AdjacentQuestionQuery,
  AdjacentQuestionVariables,
  QuestionAnswerImagesQuery,
  QuestionAnswerImagesVariables,
  QuestionFiltersQuery,
  QuestionFiltersVariables,
  QuestionsOnPageQuery,
  QuestionsOnPageVariables,
  QuestionsQuery,
  QuestionsVariables,
  RecentQuestionsQuery,
  RecentQuestionsVariables,
  SearchGradesQuery,
  SearchGradesVariables,
  SearchHistoryQuery,
  SearchHistoryVariables,
  SearchQuestionsQuery,
  SearchQuestionsVariables,
  SimilarQuestionsQuery,
  SimilarQuestionsVariables,
  SuggestQuery,
  SuggestVariables,
  UnitsQuery,
  UnitsVariables,
} from "../generated/operations.ts";
import type {
  QuestionDifficultyEnum,
  SchoolTypeEnum,
  SearchCourseEnum,
  SearchSubjectEnum,
} from "../generated/schema.ts";
import { Resource } from "./resource.ts";

export type Question = QuestionsQuery["questions"][number];
export type QuestionSearchResult = SearchQuestionsQuery["searchQuestions"];
export type SimilarQuestions = SimilarQuestionsQuery["searchSimilarQuestions"];
export type Unit = NonNullable<UnitsQuery["searchUnits"]>["units"][number];
export type Suggestions = SuggestQuery;
export type SearchGrades = SearchGradesQuery;
export type QuestionFilters = QuestionFiltersQuery;
export type SearchHistoryEntry = SearchHistoryQuery["searchWordsHistories"][number];
export type QuestionAnswerImages = QuestionAnswerImagesQuery["questionAnswerImages"];
export type QuestionOnPage = NonNullable<QuestionsOnPageQuery["questionsFromSelectedPage"]>[number];
export type AdjacentQuestion = NonNullable<AdjacentQuestionQuery["adjacentQuestion"]>;
export type RecentQuestion = RecentQuestionsQuery["viewQuestionHistories"][number];

/** Unit levels: 4 = large unit (大単元), 5 = middle unit (中単元), 6 = small unit (小単元). */
export type UnitHierarchy = 4 | 5 | 6;

/** Grade or school type to search in. Pass one of them. */
export type SearchScope = {
  /** A grade code from `grades()`. */
  gradeCode?: string;
  /** For entrance exam problems, a school type instead of a grade. */
  schoolType?: SchoolTypeEnum;
};

export type UnitsOptions = SearchScope & {
  subject: SearchSubjectEnum;
  course?: SearchCourseEnum;
};

export type SuggestOptions = UnitsOptions & {
  text: string;
};

export type QuestionSearchOptions = SearchScope & {
  unitId: string;
  /** The level of `unitId`. Use a unit's `hitHierarchy` from `suggest()`, or see `unitHierarchy()`. */
  hierarchy: UnitHierarchy;
  difficulty?: QuestionDifficultyEnum;
  /** Filter IDs from `filters()`. */
  questionTypeIds?: string[];
  questionAnswerTypeIds?: string[];
  questionPurposeTypeIds?: string[];
  first?: number;
  after?: string;
};

/** The level of a unit from `units()`: the deepest of large, middle and small unit that it has. */
export function unitHierarchy(unit: Pick<Unit, "middleUnit" | "smallUnit">): UnitHierarchy {
  if (unit.smallUnit) return 6;
  if (unit.middleUnit) return 5;
  return 4;
}

/** Problem search (問題検索) by unit, and problem details. */
export class QuestionsResource extends Resource {
  /** Grades and school types that can be searched, with their subjects and courses. */
  async grades(): Promise<SearchGrades> {
    return this.request<SearchGradesQuery, SearchGradesVariables>(docs.SEARCH_GRADES, {});
  }

  /** Problem types, answer types and purposes that searches can be filtered by. */
  async filters(subject: SearchSubjectEnum): Promise<QuestionFilters> {
    return this.request<QuestionFiltersQuery, QuestionFiltersVariables>(docs.QUESTION_FILTERS, { subject });
  }

  /** Units (単元) of a subject. */
  async units(options: UnitsOptions): Promise<Unit[]> {
    const data = await this.request<UnitsQuery, UnitsVariables>(docs.UNITS, options);
    return data.searchUnits?.units ?? [];
  }

  /** Units, schools and textbooks that match the text, as in the search box. */
  async suggest(options: SuggestOptions): Promise<Suggestions> {
    const { text, ...scope } = options;
    return this.request<SuggestQuery, SuggestVariables>(docs.SUGGEST, { ...scope, inputText: text });
  }

  /** Recent searches. */
  async history(): Promise<SearchHistoryEntry[]> {
    const data = await this.request<SearchHistoryQuery, SearchHistoryVariables>(docs.SEARCH_HISTORY, {});
    return data.searchWordsHistories;
  }

  /** Problems in a unit, with the student's understanding level and whether each is already a todo. */
  async search(options: QuestionSearchOptions): Promise<QuestionSearchResult> {
    const data = await this.request<SearchQuestionsQuery, SearchQuestionsVariables>(docs.SEARCH_QUESTIONS, {
      unitId: options.unitId,
      searchHierarchy: options.hierarchy,
      gradeCode: options.gradeCode,
      schoolType: options.schoolType,
      difficulty: options.difficulty,
      questionTypeIds: options.questionTypeIds,
      questionAnswerTypeIds: options.questionAnswerTypeIds,
      questionPurposeTypeIds: options.questionPurposeTypeIds,
      studentId: this.studentId,
      first: options.first ?? 20,
      after: options.after,
    });
    return data.searchQuestions;
  }

  /** Problems similar to the given one. */
  async similar(questionId: string, options: { first?: number; after?: string } = {}): Promise<SimilarQuestions> {
    const data = await this.request<SimilarQuestionsQuery, SimilarQuestionsVariables>(docs.SIMILAR_QUESTIONS, {
      questionId,
      studentId: this.studentId,
      first: options.first ?? 20,
      after: options.after,
    });
    return data.searchSimilarQuestions;
  }

  async get(questionIds: string[]): Promise<Question[]> {
    const data = await this.request<QuestionsQuery, QuestionsVariables>(docs.QUESTIONS, { questionIds });
    return data.questions;
  }

  /** Problems on a page of a textbook. */
  async onPage(textbookId: string, pageNumber: number): Promise<QuestionOnPage[]> {
    const data = await this.request<QuestionsOnPageQuery, QuestionsOnPageVariables>(docs.QUESTIONS_ON_PAGE, {
      textbookId,
      pageNumber,
    });
    return data.questionsFromSelectedPage ?? [];
  }

  /** The problem before or after the given one in its textbook. */
  async adjacent(questionId: string, direction: "previous" | "next"): Promise<AdjacentQuestion | null> {
    const data = await this.request<AdjacentQuestionQuery, AdjacentQuestionVariables>(docs.ADJACENT_QUESTION, {
      questionId,
      direction,
    });
    return data.adjacentQuestion;
  }

  /** Answer pages of a problem. */
  async answerImages(questionId: string): Promise<QuestionAnswerImages> {
    const data = await this.request<QuestionAnswerImagesQuery, QuestionAnswerImagesVariables>(
      docs.QUESTION_ANSWER_IMAGES,
      { questionId },
    );
    return data.questionAnswerImages;
  }

  /** Recently viewed problems. */
  async recent(): Promise<RecentQuestion[]> {
    const data = await this.request<RecentQuestionsQuery, RecentQuestionsVariables>(docs.RECENT_QUESTIONS, {});
    return data.viewQuestionHistories;
  }
}
