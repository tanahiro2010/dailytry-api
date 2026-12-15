/**
 * Documents for the `student_query` endpoint, copied from the web app's AI pages.
 *
 * The `student_query` schema cannot be introspected without logging in, so these documents
 * are not validated against a schema and their types in resources/ai.ts are written by hand.
 */

import { MUTATION_ERRORS } from "../fields.ts";

const QUESTION_HINT_FIELDS = `
  id
  requestId
  status
  hintText
  additionalQuestionCount
  errorCode
  errorMessage
`;

const QUESTION_HINT_RESPONSE_FIELDS = `
  id
  requestId
  status
  additionalQuestionCount
  responseText
  responseErrorCode
  responseErrorMessage
`;

const EXTERNAL_MATERIAL_FIELDS = `
  id
  requestId
  status
  hintText
  answerText
  responseText
  errorCode
  errorMessage
  responseErrorCode
  responseErrorMessage
  subject
  imageUrl
  unitIds
`;

export const REQUEST_QUESTION_HINT = `
  mutation StudentRequestLmsHint($input: StudentRequestLmsHintInput!) {
    studentRequestLmsHint(input: $input) {
      studentQuestionHint {
        ${QUESTION_HINT_FIELDS}
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const QUESTION_HINT = `
  query StudentQuestionHintPoll($requestId: String!) {
    studentQuestionHint(requestId: $requestId) {
      ${QUESTION_HINT_FIELDS}
    }
  }
`;

export const QUESTION_HINT_RESPONSE = `
  query StudentQuestionHintAdditionalPoll($requestId: String!) {
    studentQuestionHint(requestId: $requestId) {
      ${QUESTION_HINT_RESPONSE_FIELDS}
    }
  }
`;

export const ASK_ABOUT_QUESTION = `
  mutation RequestLmsAdditionalQuestion($input: StudentRequestAdditionalQuestionInput!) {
    studentRequestAdditionalQuestion(input: $input) {
      studentQuestionHint {
        ${QUESTION_HINT_RESPONSE_FIELDS}
      }
      ${MUTATION_ERRORS}
      success
    }
  }
`;

export const RESET_QUESTION_COUNT = `
  mutation StudentResetAdditionalQuestionCount($input: StudentResetAdditionalQuestionCountInput!) {
    studentResetAdditionalQuestionCount(input: $input) {
      studentQuestionHint {
        id
        additionalQuestionCount
        sessionId
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const START_MATERIAL_SESSION = `
  mutation StudentStartExternalMaterialSession($input: StudentStartExternalMaterialSessionInput!) {
    studentStartExternalMaterialSession(input: $input) {
      externalMaterialSession {
        id
        sessionUuid
        status
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const REQUEST_MATERIAL_UPLOAD_URL = `
  mutation StudentRequestExternalMaterialUploadUrl($input: StudentRequestExternalMaterialUploadUrlInput!) {
    studentRequestExternalMaterialUploadUrl(input: $input) {
      presignedUrl
      objectKey
      ${MUTATION_ERRORS}
    }
  }
`;

export const CREATE_MATERIAL = `
  mutation StudentCreateExternalMaterial($input: StudentCreateExternalMaterialInput!) {
    studentCreateExternalMaterial(input: $input) {
      externalMaterial {
        id
        status
        imageObjectKey
        requestId
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const REQUEST_MATERIAL_HINT_ANSWER = `
  mutation StudentRequestExternalHintAnswer($input: StudentRequestExternalHintAnswerInput!) {
    studentRequestExternalHintAnswer(input: $input) {
      externalMaterial {
        id
        requestId
        status
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const MATERIAL = `
  query StudentExternalMaterial($requestId: String!) {
    studentExternalMaterial(requestId: $requestId) {
      ${EXTERNAL_MATERIAL_FIELDS}
    }
  }
`;

export const ASK_ABOUT_MATERIAL = `
  mutation StudentRequestAdditionalQuestion($input: StudentRequestAdditionalQuestionInput!) {
    studentRequestAdditionalQuestion(input: $input) {
      externalMaterial {
        id
        requestId
        status
      }
      ${MUTATION_ERRORS}
      success
    }
  }
`;

export const CREATE_MATERIAL_TODO = `
  mutation StudentCreateExternalMaterialFreetextTodo($input: StudentCreateExternalMaterialFreetextTodoInput!) {
    studentCreateExternalMaterialFreetextTodo(input: $input) {
      studentTodo {
        id
      }
      ${MUTATION_ERRORS}
    }
  }
`;

export const FINISH_MATERIAL_SESSION = `
  mutation StudentFinishExternalMaterialSession($input: StudentFinishExternalMaterialSessionInput!) {
    studentFinishExternalMaterialSession(input: $input) {
      externalMaterialSession {
        id
        status
        completedAt
      }
      ${MUTATION_ERRORS}
    }
  }
`;
