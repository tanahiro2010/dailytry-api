import { MUTATION_ERRORS, PAGE_INFO, PAST_EXAM_FIELDS, QUESTION_FIELDS } from "./fields.ts";

export const BOOKMARKED_QUESTIONS = `
  query BookmarkedQuestions(
    $gradeCode: String
    $schoolType: SchoolTypeEnum
    $subject: SearchSubjectEnum
    $difficulty: QuestionDifficultyEnum
    $first: Int
    $after: String
  ) {
    bookmarkedQuestions(
      gradeCode: $gradeCode
      schoolType: $schoolType
      subject: $subject
      difficulty: $difficulty
      first: $first
      after: $after
    ) {
      totalCount
      nodes {
        ${QUESTION_FIELDS}
      }
      ${PAGE_INFO}
    }
  }
`;

export const BOOKMARKED_PAST_EXAMS = `
  query BookmarkedPastExams($first: Int, $after: String) {
    bookmarkedPastExamQuestions(first: $first, after: $after) {
      nodes {
        ${PAST_EXAM_FIELDS}
      }
      ${PAGE_INFO}
    }
  }
`;

export const SET_QUESTION_BOOKMARKS = `
  mutation SetQuestionBookmarks($input: QuestionBookmarksInput!) {
    questionBookmarks(input: $input) {
      bookmarkedQuestionIds
      unbookmarkedQuestionIds
      ${MUTATION_ERRORS}
    }
  }
`;

export const SET_PAST_EXAM_BOOKMARKS = `
  mutation SetPastExamBookmarks($input: PastExamBookmarksInput!) {
    pastExamBookmarks(input: $input) {
      bookmarkedPastExamIds
      unbookmarkedPastExamIds
      ${MUTATION_ERRORS}
    }
  }
`;
