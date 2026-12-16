import { MUTATION_ERRORS, TEXTBOOK_FIELDS } from "./fields.ts";

const BOOKSHELF_TEXTBOOK_FIELDS = `
  ${TEXTBOOK_FIELDS}
  learner
  genre
  textbookPurposeTypes {
    id
    name
  }
  isFavorite
`;

const TEXTBOOK_CONTENT_FIELDS = `
  id
  chapterName
  startPageNumber
  endPageNumber
`;

export const TEXTBOOKS = `
  query Textbooks(
    $gradeCode: String!
    $subject: SearchSubjectEnum!
    $difficulty: TextbookDifficultyEnum
    $textbookPurposeTypeIds: [ID!]
  ) {
    textbookBooks(
      gradeCode: $gradeCode
      subject: $subject
      difficulty: $difficulty
      textbookPurposeTypeIds: $textbookPurposeTypeIds
    ) {
      ${BOOKSHELF_TEXTBOOK_FIELDS}
    }
  }
`;

export const TEXTBOOK_PURPOSE_TYPES = `
  query TextbookPurposeTypes {
    textbookPurposeTypes {
      id
      name
    }
  }
`;

export const TEXTBOOK_CONTENTS = `
  query TextbookContents($textbookId: ID!) {
    viewTextbookContents(textbookId: $textbookId) {
      textbook {
        ${BOOKSHELF_TEXTBOOK_FIELDS}
      }
      textbookContents {
        ${TEXTBOOK_CONTENT_FIELDS}
      }
    }
  }
`;

export const TEXTBOOK_PAGE = `
  query TextbookPage($textbookId: ID!, $pageNumber: Int) {
    viewTextbookImage(textbookId: $textbookId, pageNumber: $pageNumber) {
      textbook {
        ${TEXTBOOK_FIELDS}
        lastPageNumber
        isRightOpening
      }
      textbookContent {
        ${TEXTBOOK_CONTENT_FIELDS}
      }
      prevTextbookContent {
        ${TEXTBOOK_CONTENT_FIELDS}
      }
      nextTextbookContent {
        ${TEXTBOOK_CONTENT_FIELDS}
      }
      textbookImage {
        id
        pageNumber
        image
      }
    }
  }
`;

export const TEXTBOOK_ANSWER_IMAGES = `
  query TextbookAnswerImages($textbookId: ID!, $pageNumber: Int!) {
    viewTextbookAnswerImages(textbookId: $textbookId, pageNumber: $pageNumber) {
      id
      pageNumber
      image
    }
  }
`;

export const FAVORITE_TEXTBOOKS = `
  query FavoriteTextbooks($studentId: ID!) {
    studentFavoriteTextbooks(studentId: $studentId) {
      ${BOOKSHELF_TEXTBOOK_FIELDS}
    }
  }
`;

export const SET_FAVORITE_TEXTBOOKS = `
  mutation SetFavoriteTextbooks($input: StudentSetFavoriteTextbooksInput!) {
    studentSetFavoriteTextbooks(input: $input) {
      favoriteTextbookIds
      unfavoriteTextbookIds
      ${MUTATION_ERRORS}
    }
  }
`;

export const RECENT_TEXTBOOKS = `
  query RecentTextbooks {
    viewTextbookHistories {
      lastPage
      textbook {
        ${BOOKSHELF_TEXTBOOK_FIELDS}
      }
    }
  }
`;
