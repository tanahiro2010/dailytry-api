import * as docs from "../documents/todos.ts";
import type {
  AddQuestionTodosMutation,
  AddQuestionTodosVariables,
  CreateTodoMutation,
  CreateTodoVariables,
  DeleteTodoMutation,
  DeleteTodoVariables,
  TodoAnswerImagesQuery,
  TodoAnswerImagesVariables,
  TodoDatesQuery,
  TodoDatesVariables,
  TodoQuery,
  TodosByDateQuery,
  TodosByDateVariables,
  TodosByDeadlineQuery,
  TodosByDeadlineVariables,
  TodoVariables,
  UpdateTodoMutation,
  UpdateTodoVariables,
} from "../generated/operations.ts";
import type {
  SearchSubjectEnum,
  StudentCreateStudentFreetextTodoInput,
  StudentTodoUnderstandingLevelEnum,
  StudentUpdateStudentTodoInput,
} from "../generated/schema.ts";
import { mutationResult, Resource, throwIfMutationFailed } from "./resource.ts";

export type Todo = NonNullable<CreateTodoMutation["studentCreateStudentFreetextTodo"]["studentTodo"]>;
export type TodoDetail = NonNullable<TodoQuery["studentGuardianStudentTodo"]>;
export type TodoWithTeaching = TodosByDateQuery["todoListByRegistrationDate"][number];
export type TodoDates = TodoDatesQuery["todoDatesByRegistrationDate"];
export type TodoAnswerImages = NonNullable<TodoAnswerImagesQuery["studentGuardianStudentTodoAnswerImages"]>;
export type TodosByDeadline = TodosByDeadlineQuery["todoListByExpiredDate"];

export type TodosByDeadlineOptions = {
  subject?: SearchSubjectEnum;
  understandingLevel?: StudentTodoUnderstandingLevelEnum;
  /** Page size for incomplete todos. Defaults to 20. */
  incompleteFirst?: number;
  incompleteAfter?: string;
  /** Page size for completed todos. Defaults to 20. */
  completedFirst?: number;
  completedAfter?: string;
};

export type AddQuestionTodosInput = {
  /** Problem IDs, for example from `client.questions.search()`. */
  questionIds?: string[];
  /** Past exam problem IDs, for example from `client.pastExams.search()`. */
  pastExamIds?: string[];
  /** `YYYY-MM-DD` */
  expiredOn?: string;
  memo?: string;
};

/** Todos (やること). */
export class TodosResource extends Resource {
  /** Incomplete and completed todos ordered by deadline, with cursor pagination. */
  async listByDeadline(options: TodosByDeadlineOptions = {}): Promise<TodosByDeadline> {
    const data = await this.request<TodosByDeadlineQuery, TodosByDeadlineVariables>(docs.TODOS_BY_DEADLINE, {
      studentId: this.studentId,
      subject: options.subject,
      understandingLevel: options.understandingLevel,
      incompleteFirst: options.incompleteFirst ?? 20,
      incompleteAfter: options.incompleteAfter,
      completedFirst: options.completedFirst ?? 20,
      completedAfter: options.completedAfter,
    });
    return data.todoListByExpiredDate;
  }

  /** Todos registered on `date` (`YYYY-MM-DD`). Todos from a lesson include the lesson. */
  async listByDate(date: string, subject?: SearchSubjectEnum): Promise<TodoWithTeaching[]> {
    const data = await this.request<TodosByDateQuery, TodosByDateVariables>(docs.TODOS_BY_DATE, {
      studentId: this.studentId,
      date,
      subject,
    });
    return data.todoListByRegistrationDate;
  }

  /** Dates that have todos, with counts by type. `startDate` (`YYYY-MM-DD`) limits it to that date and later. */
  async dates(startDate?: string): Promise<TodoDates> {
    const data = await this.request<TodoDatesQuery, TodoDatesVariables>(docs.TODO_DATES, {
      studentId: this.studentId,
      todoStartDate: startDate,
    });
    return data.todoDatesByRegistrationDate;
  }

  /** A todo with its problem or past exam problem. */
  async get(id: string): Promise<TodoDetail | null> {
    const data = await this.request<TodoQuery, TodoVariables>(docs.TODO, { id });
    return data.studentGuardianStudentTodo;
  }

  /** Answer images for a todo's problem. */
  async answerImages(id: string): Promise<TodoAnswerImages | null> {
    const data = await this.request<TodoAnswerImagesQuery, TodoAnswerImagesVariables>(docs.TODO_ANSWER_IMAGES, { id });
    return data.studentGuardianStudentTodoAnswerImages;
  }

  /** Creates a free-text todo. */
  async create(input: Omit<StudentCreateStudentFreetextTodoInput, "clientMutationId">): Promise<Todo> {
    const data = await this.request<CreateTodoMutation, CreateTodoVariables>(docs.CREATE_TODO, { input });
    return mutationResult(data.studentCreateStudentFreetextTodo, data.studentCreateStudentFreetextTodo.studentTodo);
  }

  /** Adds problems or past exam problems as todos. */
  async addQuestions(input: AddQuestionTodosInput): Promise<Todo[]> {
    const data = await this.request<AddQuestionTodosMutation, AddQuestionTodosVariables>(docs.ADD_QUESTION_TODOS, {
      input: {
        questionIds: input.questionIds,
        pastExamIds: input.pastExamIds,
        expiredOn: input.expiredOn,
        memoQuestion: input.memo ?? "",
      },
    });
    throwIfMutationFailed(data.studentCreateStudentTodos);
    return data.studentCreateStudentTodos.studentTodos ?? [];
  }

  async update(input: Omit<StudentUpdateStudentTodoInput, "clientMutationId">): Promise<Todo> {
    const data = await this.request<UpdateTodoMutation, UpdateTodoVariables>(docs.UPDATE_TODO, { input });
    return mutationResult(data.studentUpdateStudentTodo, data.studentUpdateStudentTodo.studentTodo);
  }

  /** Updates only the understanding level of a todo. */
  async setUnderstandingLevel(id: string, understandingLevel: StudentTodoUnderstandingLevelEnum): Promise<Todo> {
    return this.update({ id, understandingLevel, onlyUnderstandingLevel: true });
  }

  async delete(id: string): Promise<Todo> {
    const data = await this.request<DeleteTodoMutation, DeleteTodoVariables>(docs.DELETE_TODO, {
      input: { studentId: this.studentId, id },
    });
    return mutationResult(data.deleteStudentTodo, data.deleteStudentTodo.studentTodo);
  }
}
