import { PAGE_INFO, PAST_EXAM_FIELDS, SCHOOL_FIELDS } from "./fields.ts";

const SEARCH_ARGUMENTS = `
  codeObunsha: $codeObunsha
  codeEisyun: $codeEisyun
  examYear: $examYear
  subject: $subject
  universityIndividualCourse: $universityIndividualCourse
  commonTestCourse: $commonTestCourse
  schoolFacultyName: $schoolFacultyName
  schoolDepartmentName: $schoolDepartmentName
  examName: $examName
  first: $first
  after: $after
`;

const SEARCH_VARIABLES = `
  $codeObunsha: String
  $codeEisyun: String
  $examYear: Int
  $subject: SearchSubjectEnum
  $universityIndividualCourse: UniversityIndividualCourseEnum
  $commonTestCourse: CommonTestCourseEnum
  $schoolFacultyName: String
  $schoolDepartmentName: String
  $examName: String
  $first: Int
  $after: String
`;

export const PAST_EXAM_SCHOOLS = `
  query PastExamSchools($schoolType: SchoolTypeEnum, $isCommonTest: Boolean) {
    pastExamSchools(schoolType: $schoolType, isCommonTest: $isCommonTest) {
      ${SCHOOL_FIELDS}
    }
  }
`;

export const PAST_EXAM_YEARS = `
  query PastExamYears($schoolId: ID!) {
    examYears(schoolId: $schoolId) {
      examYears
    }
  }
`;

export const PAST_EXAM_NAMES_AND_SUBJECTS = `
  query PastExamNamesAndSubjects($schoolId: ID!, $examYear: Int!) {
    examNamesAndSubjects(schoolId: $schoolId, examYear: $examYear) {
      examName
      subject
    }
  }
`;

export const PAST_EXAM_FACULTIES = `
  query PastExamFaculties($schoolId: ID!) {
    examYearFaculties(schoolId: $schoolId) {
      examYear
      schoolFacultyNames
    }
  }
`;

export const UNIVERSITY_EXAM_CATEGORIES = `
  query UniversityExamCategories($schoolId: ID!, $examYear: Int!, $schoolFacultyName: String!) {
    examCategoryUniversityIndividualCourses(
      schoolId: $schoolId
      examYear: $examYear
      schoolFacultyName: $schoolFacultyName
    ) {
      examCategory {
        departmentName
        examName
        examDate
      }
      universityIndividualCourses
    }
  }
`;

export const COMMON_TEST_COURSES = `
  query CommonTestCourses($schoolId: ID!, $examYear: Int) {
    commonTestCourses(schoolId: $schoolId, examYear: $examYear) {
      commonTestCourses
    }
  }
`;

export const SEARCH_PAST_EXAMS = `
  query SearchPastExams(${SEARCH_VARIABLES}) {
    searchPastExams(${SEARCH_ARGUMENTS}) {
      nodes {
        ${PAST_EXAM_FIELDS}
        isEnabled
        understandingLevel
        hasRegistered
      }
      ${PAGE_INFO}
    }
  }
`;

export const PAST_EXAM_EXPLANATIONS = `
  query PastExamExplanations(${SEARCH_VARIABLES}) {
    searchPastExamExplanationImages(${SEARCH_ARGUMENTS}) {
      nodes {
        ${PAST_EXAM_FIELDS}
        pastExamExplanationImages {
          image
          displayNumber
        }
      }
      ${PAGE_INFO}
    }
  }
`;

export const PAST_EXAMS = `
  query PastExams($pastExamIds: [ID!]!) {
    pastExams(pastExamIds: $pastExamIds) {
      ${PAST_EXAM_FIELDS}
    }
  }
`;

export const RECENT_PAST_EXAMS = `
  query RecentPastExams {
    viewPastExamHistories {
      viewedOn
      pastExam {
        ${PAST_EXAM_FIELDS}
      }
    }
  }
`;
