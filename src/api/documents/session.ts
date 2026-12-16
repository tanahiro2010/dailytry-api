import { MUTATION_ERRORS } from "./fields.ts";

export const LOGOUT = `
  mutation Logout {
    logout {
      ${MUTATION_ERRORS}
    }
  }
`;

export const UPDATE_PASSWORD = `
  mutation UpdatePassword($input: UpdateStudentPasswordInput!) {
    updateStudentPassword(input: $input) {
      token
      ${MUTATION_ERRORS}
    }
  }
`;
