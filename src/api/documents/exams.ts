import { MUTATION_ERRORS, SUBJECT_CATEGORY_FIELDS } from "./fields.ts";

const EXAM_RESULT_FIELDS = `
  id
  studentExamId
  score
  maxScore
  preparationReview
  responseReview
  carelessMistakeReview
  satisfaction
  subjectCategory {
    ${SUBJECT_CATEGORY_FIELDS}
  }
  subject {
    id
    studentOptionalSubjectId
    name
    color
  }
`;

const EXAM_FIELDS = `
  id
  grade {
    code
    name
  }
  kind
  name
  examinedOn
  startedOn
  endedOn
  lastOperatorRoleName
  lastOperatorName
  isStudentExamResultCreatable
  isStudentExamResultCopyable
  hasStudentExamResults
  studentExamResults {
    ${EXAM_RESULT_FIELDS}
  }
`;

const SUBJECT_CATEGORY_SELECTION_FIELDS = `
  id
  name
  subjects {
    id
    studentOptionalSubjectId
    name
  }
`;

export const EXAM_GRADES = `
  query ExamGrades {
    examGradeSelections {
      code
      name
    }
  }
`;

export const CURRENT_EXAMS = `
  query CurrentExams {
    viewer {
      __typename
      ... on LoginStudent {
        student {
          gradeCode
          currentStudentExams {
            ${EXAM_FIELDS}
          }
        }
      }
    }
  }
`;

export const EXAMS = `
  query Exams($studentId: ID!, $gradeCode: ID!) {
    viewer {
      studentExams(studentId: $studentId, gradeCode: $gradeCode) {
        ${EXAM_FIELDS}
      }
      studentSubjectCategorySelections(studentId: $studentId, gradeCode: $gradeCode) {
        ${SUBJECT_CATEGORY_SELECTION_FIELDS}
      }
    }
  }
`;

export const CREATE_EXAMS = `
  mutation CreateExams($input: BulkRegisterStudentExamsInput!) {
    bulkRegisterStudentExams(input: $input) {
      studentExams {
        ${EXAM_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const UPDATE_EXAM = `
  mutation UpdateExam($input: UpdateStudentExamInput!) {
    updateStudentExam(input: $input) {
      studentExam {
        ${EXAM_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const DELETE_EXAM = `
  mutation DeleteExam($input: DeleteStudentExamInput!) {
    deleteStudentExam(input: $input) {
      studentExam {
        ${EXAM_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const CREATE_EXAM_RESULT = `
  mutation CreateExamResult($input: RegisterStudentExamResultInput!) {
    registerStudentExamResult(input: $input) {
      studentExamResult {
        ${EXAM_RESULT_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const UPDATE_EXAM_RESULT = `
  mutation UpdateExamResult($input: UpdateStudentExamResultInput!) {
    updateStudentExamResult(input: $input) {
      studentExamResult {
        ${EXAM_RESULT_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const DELETE_EXAM_RESULT = `
  mutation DeleteExamResult($input: DeleteStudentExamResultInput!) {
    deleteStudentExamResult(input: $input) {
      studentExamResult {
        ${EXAM_RESULT_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const COPY_EXAM_RESULTS = `
  mutation CopyExamResults($input: BulkCopyStudentExamResultsInput!) {
    bulkCopyStudentExamResults(input: $input) {
      studentExamResults {
        ${EXAM_RESULT_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const SET_OPTIONAL_SUBJECTS = `
  mutation SetOptionalSubjects($input: BulkUpsertStudentOptionalSubjectsInput!) {
    bulkUpsertStudentOptionalSubjects(input: $input) {
      studentSubjectCategorySelections {
        ${SUBJECT_CATEGORY_SELECTION_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;
