import { MUTATION_ERRORS } from "./fields.ts";

export const PRINT_OFFICE = `
  query PrintOffice($printCode: ID!) {
    printOffice(printCode: $printCode) {
      printCode
      name
    }
  }
`;

export const PRINT_LOCATION = `
  query PrintLocation($id: ID!) {
    printLocation(id: $id) {
      isClass
    }
  }
`;

export const SUBMIT_PRINT_REQUEST = `
  mutation SubmitPrintRequest($input: SubmitPrintRequestInput!) {
    submitPrintRequest(input: $input) {
      success
      message
      pdfUrl
      ${MUTATION_ERRORS}
    }
  }
`;
