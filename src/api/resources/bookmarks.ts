import * as docs from "../documents/bookmarks.ts";
import type {
  BookmarkedPastExamsQuery,
  BookmarkedPastExamsVariables,
  BookmarkedQuestionsQuery,
  BookmarkedQuestionsVariables,
  SetPastExamBookmarksMutation,
  SetPastExamBookmarksVariables,
  SetQuestionBookmarksMutation,
  SetQuestionBookmarksVariables,
} from "../generated/operations.ts";
import type { QuestionDifficultyEnum, SchoolTypeEnum, SearchSubjectEnum } from "../generated/schema.ts";
import { Resource, throwIfMutationFailed } from "./resource.ts";

export type BookmarkedQuestions = BookmarkedQuestionsQuery["bookmarkedQuestions"];
export type BookmarkedPastExams = BookmarkedPastExamsQuery["bookmarkedPastExamQuestions"];

export type BookmarkedQuestionsOptions = {
  gradeCode?: string;
  schoolType?: SchoolTypeEnum;
  subject?: SearchSubjectEnum;
  difficulty?: QuestionDifficultyEnum;
  first?: number;
  after?: string;
};

/** Bookmarked problems and past exam problems (ブックマーク). */
export class BookmarksResource extends Resource {
  async questions(options: BookmarkedQuestionsOptions = {}): Promise<BookmarkedQuestions> {
    const data = await this.request<BookmarkedQuestionsQuery, BookmarkedQuestionsVariables>(docs.BOOKMARKED_QUESTIONS, {
      ...options,
      first: options.first ?? 20,
    });
    return data.bookmarkedQuestions;
  }

  async pastExams(options: { first?: number; after?: string } = {}): Promise<BookmarkedPastExams> {
    const data = await this.request<BookmarkedPastExamsQuery, BookmarkedPastExamsVariables>(docs.BOOKMARKED_PAST_EXAMS, {
      first: options.first ?? 20,
      after: options.after,
    });
    return data.bookmarkedPastExamQuestions;
  }

  async addQuestions(questionIds: string[]): Promise<void> {
    await this.#setQuestionBookmarks({ bookmarkOn: questionIds });
  }

  async removeQuestions(questionIds: string[]): Promise<void> {
    await this.#setQuestionBookmarks({ bookmarkOff: questionIds });
  }

  async addPastExams(pastExamIds: string[]): Promise<void> {
    await this.#setPastExamBookmarks({ bookmarkOn: pastExamIds });
  }

  async removePastExams(pastExamIds: string[]): Promise<void> {
    await this.#setPastExamBookmarks({ bookmarkOff: pastExamIds });
  }

  async #setQuestionBookmarks(input: SetQuestionBookmarksVariables["input"]): Promise<void> {
    const data = await this.request<SetQuestionBookmarksMutation, SetQuestionBookmarksVariables>(
      docs.SET_QUESTION_BOOKMARKS,
      { input },
    );
    throwIfMutationFailed(data.questionBookmarks);
  }

  async #setPastExamBookmarks(input: SetPastExamBookmarksVariables["input"]): Promise<void> {
    const data = await this.request<SetPastExamBookmarksMutation, SetPastExamBookmarksVariables>(
      docs.SET_PAST_EXAM_BOOKMARKS,
      { input },
    );
    throwIfMutationFailed(data.pastExamBookmarks);
  }
}
