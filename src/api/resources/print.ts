import * as docs from "../documents/print.ts";
import type {
  PrintLocationQuery,
  PrintLocationVariables,
  PrintOfficeQuery,
  PrintOfficeVariables,
  SubmitPrintRequestMutation,
  SubmitPrintRequestVariables,
} from "../generated/operations.ts";
import type { StudentTodoTypeEnum } from "../generated/schema.ts";
import { DailyTryMutationError } from "../errors.ts";
import { Resource, throwIfMutationFailed } from "./resource.ts";

export type PrintOffice = NonNullable<PrintOfficeQuery["printOffice"]>;
export type PrintResult = Omit<SubmitPrintRequestMutation["submitPrintRequest"], "errors">;

export type PrintRequest = {
  /** The classroom printer's print code. */
  printCode?: string;
  /** Whether the printer is in a classroom. See `location()`. */
  isClass: boolean;
  questionIds?: string[];
  pastExamIds?: string[];
  /** The todos to create for the printed problems. */
  todoType: StudentTodoTypeEnum;
  /** `YYYY-MM-DD` */
  expiredOn?: string;
  /** Print the explanations too. */
  includeExplanation: boolean;
};

/** Printing problems at a classroom printer (印刷). */
export class PrintResource extends Resource {
  /** The classroom for a print code, or null when the code is unknown. */
  async office(printCode: string): Promise<PrintOffice | null> {
    const data = await this.request<PrintOfficeQuery, PrintOfficeVariables>(docs.PRINT_OFFICE, { printCode });
    return data.printOffice;
  }

  /** Whether a print location is a classroom. */
  async location(id: string): Promise<{ isClass: boolean }> {
    const data = await this.request<PrintLocationQuery, PrintLocationVariables>(docs.PRINT_LOCATION, { id });
    return data.printLocation;
  }

  /** Sends problems to the printer and adds them as todos. Returns the PDF URL when one is made. */
  async submit(request: PrintRequest): Promise<PrintResult> {
    const data = await this.request<SubmitPrintRequestMutation, SubmitPrintRequestVariables>(docs.SUBMIT_PRINT_REQUEST, {
      input: {
        studentId: this.studentId,
        printCode: request.printCode,
        isClass: request.isClass,
        questionIds: request.questionIds,
        pastExamIds: request.pastExamIds,
        todoType: request.todoType,
        expiredOn: request.expiredOn,
        isExplanationIncluded: request.includeExplanation,
      },
    });
    const { errors, ...result } = data.submitPrintRequest;
    throwIfMutationFailed({ errors });
    if (!result.success) {
      throw new DailyTryMutationError([{ name: "print", type: "failed", message: result.message ?? "Print request failed" }]);
    }
    return result;
  }
}
