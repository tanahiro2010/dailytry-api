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
