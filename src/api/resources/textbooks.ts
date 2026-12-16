import * as docs from "../documents/textbooks.ts";
import type {
  FavoriteTextbooksQuery,
  FavoriteTextbooksVariables,
  RecentTextbooksQuery,
  RecentTextbooksVariables,
  SetFavoriteTextbooksMutation,
  SetFavoriteTextbooksVariables,
  TextbookAnswerImagesQuery,
  TextbookAnswerImagesVariables,
  TextbookContentsQuery,
  TextbookContentsVariables,
  TextbookPageQuery,
  TextbookPageVariables,
  TextbookPurposeTypesQuery,
  TextbookPurposeTypesVariables,
  TextbooksQuery,
  TextbooksVariables,
} from "../generated/operations.ts";
import type { SearchSubjectEnum, TextbookDifficultyEnum } from "../generated/schema.ts";
import { Resource, throwIfMutationFailed } from "./resource.ts";

export type Textbook = TextbooksQuery["textbookBooks"][number];
export type TextbookContents = NonNullable<TextbookContentsQuery["viewTextbookContents"]>;
export type TextbookPage = TextbookPageQuery["viewTextbookImage"];
export type TextbookImage = TextbookAnswerImagesQuery["viewTextbookAnswerImages"][number];
export type TextbookPurposeType = TextbookPurposeTypesQuery["textbookPurposeTypes"][number];
export type RecentTextbook = RecentTextbooksQuery["viewTextbookHistories"][number];

export type TextbookListOptions = {
  /** A grade code from `client.questions.grades()`. */
  gradeCode: string;
  subject: SearchSubjectEnum;
  difficulty?: TextbookDifficultyEnum;
  /** IDs from `purposeTypes()`. */
  purposeTypeIds?: string[];
};

/** Textbooks on the bookshelf (本棚): pages, answers and favorites. */
export class TextbooksResource extends Resource {
  async list(options: TextbookListOptions): Promise<Textbook[]> {
    const data = await this.request<TextbooksQuery, TextbooksVariables>(docs.TEXTBOOKS, {
      gradeCode: options.gradeCode,
      subject: options.subject,
      difficulty: options.difficulty,
      textbookPurposeTypeIds: options.purposeTypeIds,
    });
    return data.textbookBooks;
  }

  /** Purposes a textbook can be filtered by (教科書準拠, 入試対策, ...). */
  async purposeTypes(): Promise<TextbookPurposeType[]> {
    const data = await this.request<TextbookPurposeTypesQuery, TextbookPurposeTypesVariables>(
      docs.TEXTBOOK_PURPOSE_TYPES,
      {},
    );
    return data.textbookPurposeTypes;
  }

  /** A textbook and its table of contents. */
  async contents(textbookId: string): Promise<TextbookContents | null> {
    const data = await this.request<TextbookContentsQuery, TextbookContentsVariables>(docs.TEXTBOOK_CONTENTS, {
      textbookId,
    });
    return data.viewTextbookContents;
  }

  /** The image of a page, with the chapter it belongs to. Omit `pageNumber` for the first page. */
  async page(textbookId: string, pageNumber?: number): Promise<TextbookPage> {
    const data = await this.request<TextbookPageQuery, TextbookPageVariables>(docs.TEXTBOOK_PAGE, {
      textbookId,
      pageNumber,
    });
    return data.viewTextbookImage;
  }

  /** Answer pages for a page of the textbook. */
  async answerImages(textbookId: string, pageNumber: number): Promise<TextbookImage[]> {
    const data = await this.request<TextbookAnswerImagesQuery, TextbookAnswerImagesVariables>(
      docs.TEXTBOOK_ANSWER_IMAGES,
      { textbookId, pageNumber },
    );
    return data.viewTextbookAnswerImages;
  }

  async favorites(): Promise<Textbook[]> {
    const data = await this.request<FavoriteTextbooksQuery, FavoriteTextbooksVariables>(docs.FAVORITE_TEXTBOOKS, {
      studentId: this.studentId,
    });
    return data.studentFavoriteTextbooks;
  }

  async addFavorites(textbookIds: string[]): Promise<void> {
    await this.#setFavorites({ favoriteOn: textbookIds });
  }

  async removeFavorites(textbookIds: string[]): Promise<void> {
    await this.#setFavorites({ favoriteOff: textbookIds });
  }

  /** Recently opened textbooks and the page last viewed. */
  async recent(): Promise<RecentTextbook[]> {
    const data = await this.request<RecentTextbooksQuery, RecentTextbooksVariables>(docs.RECENT_TEXTBOOKS, {});
    return data.viewTextbookHistories;
  }

  async #setFavorites(input: SetFavoriteTextbooksVariables["input"]): Promise<void> {
    const data = await this.request<SetFavoriteTextbooksMutation, SetFavoriteTextbooksVariables>(
      docs.SET_FAVORITE_TEXTBOOKS,
      { input },
    );
    throwIfMutationFailed(data.studentSetFavoriteTextbooks);
  }
}
