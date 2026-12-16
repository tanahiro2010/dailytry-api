/** Selections shared by several documents. Interpolate them into a document string. */

export const MUTATION_ERRORS = `
  errors {
    name
    type
    message
  }
`;

export const PAGE_INFO = `
  pageInfo {
    startCursor
    endCursor
    hasNextPage
    hasPreviousPage
  }
`;

export const TEACHING_SCHEDULE_FIELDS = `
  teachingStartedAt
  teachingEndedAt
  teacherName
`;

export const SUBJECT_CATEGORY_FIELDS = `
  id
  name
  color
`;

export const TEXTBOOK_FIELDS = `
  id
  title
  titleKana
  gradeCodes
  subjects
  course
  difficulty
  image
  caption
  publisher {
    id
    name
  }
  releaseYear
`;

export const QUESTION_FIELDS = `
  id
  section
  chapter
  chapterName
  questionTitle
  difficulty
  displayNumber
  startPageNumber
  mainQuestionNumber
  gradeCodes
  isEnabled
  hasExplanation
  isPrintable
  isBookmarked
  questionTags {
    questionPurposeTypes {
      id
      nameForStudent
    }
    questionTypes {
      id
      name
    }
    questionAnswerTypes {
      id
      name
    }
  }
  questionImages {
    image
    displayNumber
  }
  textbook {
    ${TEXTBOOK_FIELDS}
  }
`;

export const SCHOOL_FIELDS = `
  id
  codeObunsha
  codeEisyun
  name
  nameKana
  shortName
  schoolType
  classification
  isCommonTest
`;

export const PAST_EXAM_FIELDS = `
  id
  source
  mainQuestionNumber
  school {
    ${SCHOOL_FIELDS}
  }
  schoolFacultyName
  schoolDepartmentName
  examName
  examDate
  examYear
  subject
  universityIndividualCourse
  commonTestCourse
  pastExamType
  isPrintable
  isBookmarked
  pastExamQuestionImages {
    image
    displayNumber
  }
`;
