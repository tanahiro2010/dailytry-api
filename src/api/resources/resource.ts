import type { GraphQLEndpoint, Variables } from "../base.ts";
import { DailyTryMutationError, type MutationErrorEntry } from "../errors.ts";

/** What a resource needs from the client: the logged-in student and a way to send GraphQL. */
export interface ResourceContext {
  readonly studentId: string;
  request<TData, TVariables extends Variables = Variables>(
    document: string,
    variables?: TVariables,
    endpoint?: GraphQLEndpoint,
  ): Promise<TData>;
}

/** Base class for a group of related API methods, such as `client.todos`. */
export abstract class Resource {
  protected readonly context: ResourceContext;

  constructor(context: ResourceContext) {
    this.context = context;
  }

  protected get studentId(): string {
    return this.context.studentId;
  }

  protected request<TData, TVariables extends Variables>(
    document: string,
    variables: TVariables,
    endpoint?: GraphQLEndpoint,
  ): Promise<TData> {
    return this.context.request<TData, TVariables>(document, variables, endpoint);
  }
}

/** Mutations report failures in their payload's `errors` field instead of GraphQL errors. */
export function throwIfMutationFailed(payload: { errors: MutationErrorEntry[] | null }): void {
  if (payload.errors && payload.errors.length > 0) throw new DailyTryMutationError(payload.errors);
}

/**
 * Returns the record a mutation created or changed.
 * Throws when the payload has errors, or when the backend returned no record without saying why.
 */
export function mutationResult<T>(payload: { errors: MutationErrorEntry[] | null }, record: T | null | undefined): T {
  throwIfMutationFailed(payload);
  if (record == null) {
    throw new DailyTryMutationError([{ name: "result", type: "missing", message: "The mutation returned no result" }]);
  }
  return record;
}

