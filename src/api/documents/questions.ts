import { PAGE_INFO, QUESTION_FIELDS } from "./fields.ts";

const SEARCH_GRADE_FIELDS = `
  gradeCode
  gradeName
  gradeShortName
  searchSubjects {
    subject
    courses
  }
`;

const UNIT_FIELDS = `
  id
  gradeCodes
  schoolType
  subject
  course
  largeUnit
  middleUnit
  smallUnit
  isAiExplanationEnabled
`;

export const SEARCH_GRADES = `
  query SearchGrades {
    searchSchoolTypes {
      schoolType
      searchGrades {
        ${SEARCH_GRADE_FIELDS}
      }
    }
    searchGrades {
      ${SEARCH_GRADE_FIELDS}
    }
  }
`;

export const QUESTION_FILTERS = `
  query QuestionFilters($subject: SearchSubjectEnum!) {
    questionTypes(subject: $subject) {
      id
      name
    }
    questionAnswerTypes {
      id
      name
    }
    questionPurposeTypes {
      id
      nameForStudent
    }
  }
`;

export const UNITS = `
  query Units($gradeCode: String, $schoolType: SchoolTypeEnum, $subject: SearchSubjectEnum!, $course: SearchCourseEnum) {
    searchUnits(gradeCode: $gradeCode, schoolType: $schoolType, subject: $subject, course: $course) {
      units {
        ${UNIT_FIELDS}
      }
    }
  }
`;

export const SUGGEST = `
  query Suggest(
    $gradeCode: ID
    $schoolType: SchoolTypeEnum
    $subject: SearchSubjectEnum!
    $course: SearchCourseEnum
    $inputText: String!
  ) {
    filteredUnits(gradeCode: $gradeCode, schoolType: $schoolType, subject: $subject, course: $course, inputText: $inputText) {
      ${UNIT_FIELDS}
      hitHierarchy
    }
    filteredSchools(gradeCode: $gradeCode, schoolType: $schoolType, inputText: $inputText) {
      id
      name
      schoolType
    }
    filteredTextbooks(gradeCode: $gradeCode, schoolType: $schoolType, subject: $subject, inputText: $inputText) {
      id
      title
    }
  }
`;

export const SEARCH_HISTORY = `
  query SearchHistory {
    searchWordsHistories {
      type
      id
      name
      gradeCode
      schoolType
      subject
      course
      largeUnit
      middleUnit
      smallUnit
      hitHierarchy
    }
  }
`;

export const SEARCH_QUESTIONS = `
  query SearchQuestions(
    $unitId: ID!
    $searchHierarchy: Int!
    $gradeCode: String
    $schoolType: SchoolTypeEnum
    $difficulty: QuestionDifficultyEnum
    $questionPurposeTypeIds: [ID!]
    $questionTypeIds: [ID!]
    $questionAnswerTypeIds: [ID!]
    $studentId: ID
    $first: Int
    $after: String
  ) {
    searchQuestions(
      unitId: $unitId
      searchHierarchy: $searchHierarchy
      gradeCode: $gradeCode
      schoolType: $schoolType
      difficulty: $difficulty
      questionPurposeTypeIds: $questionPurposeTypeIds
      questionTypeIds: $questionTypeIds
      questionAnswerTypeIds: $questionAnswerTypeIds
      studentId: $studentId
      first: $first
      after: $after
    ) {
      totalCount
      nodes {
        ${QUESTION_FIELDS}
        understandingLevel(studentId: $studentId)
        hasRegistered(studentId: $studentId)
      }
      ${PAGE_INFO}
    }
  }
`;

export const QUESTIONS = `
  query Questions($questionIds: [ID!]!) {
    questions(questionIds: $questionIds) {
      ${QUESTION_FIELDS}
    }
  }
`;

export const QUESTIONS_ON_PAGE = `
  query QuestionsOnPage($textbookId: ID!, $pageNumber: Int!) {
    questionsFromSelectedPage(textbookId: $textbookId, pageNumber: $pageNumber) {
      ${QUESTION_FIELDS}
      estimatedMinutes
    }
  }
`;

export const ADJACENT_QUESTION = `
  query AdjacentQuestion($questionId: ID!, $direction: String!) {
    adjacentQuestion(questionId: $questionId, direction: $direction) {
      ${QUESTION_FIELDS}
      hasPrevious
      hasNext
    }
  }
`;

export const QUESTION_ANSWER_IMAGES = `
  query QuestionAnswerImages($questionId: ID!) {
    questionAnswerImages(id: $questionId) {
      id
      isEnabled
      textBookImages {
        image
        pageNumber
      }
    }
  }
`;

export const SIMILAR_QUESTIONS = `
  query SimilarQuestions($questionId: ID!, $studentId: ID, $first: Int, $after: String) {
    searchSimilarQuestions(questionId: $questionId, studentId: $studentId, first: $first, after: $after) {
      totalCount
      nodes {
        ${QUESTION_FIELDS}
      }
      ${PAGE_INFO}
    }
  }
`;

export const RECENT_QUESTIONS = `
  query RecentQuestions {
    viewQuestionHistories {
      viewedOn
      viewQuestion {
        ${QUESTION_FIELDS}
      }
    }
  }
`;
