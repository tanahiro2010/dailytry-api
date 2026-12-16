export type GraphQLErrorEntry = {
  message: string;
  path?: Array<string | number>;
  extensions?: { code?: string; [key: string]: unknown };
};

/** Error returned inside a mutation payload's `errors` field. */
export type MutationErrorEntry = {
  name: string;
  type: string;
  message: string;
};

export class DailyTryError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "DailyTryError";
  }
}

/** Thrown when login is rejected or a request is made without a valid token. */
export class DailyTryAuthError extends DailyTryError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "DailyTryAuthError";
  }
}

/** Thrown when the backend reports that it is under maintenance. */
export class DailyTryMaintenanceError extends DailyTryError {
  constructor(message = "DAILY TRY is under maintenance") {
    super(message);
    this.name = "DailyTryMaintenanceError";
  }
}

/** Thrown when an HTTP request fails or returns a non-JSON response. */
export class DailyTryHttpError extends DailyTryError {
  readonly status: number;

  constructor(message: string, status: number, options?: ErrorOptions) {
    super(message, options);
    this.name = "DailyTryHttpError";
    this.status = status;
  }
}

/** Thrown when a GraphQL response contains top-level `errors`. */
export class DailyTryGraphQLError extends DailyTryError {
  readonly errors: GraphQLErrorEntry[];

  constructor(errors: GraphQLErrorEntry[]) {
    super(errors.map((error) => error.message).join("; "));
    this.name = "DailyTryGraphQLError";
    this.errors = errors;
  }
}

/** Thrown when a mutation succeeds at the GraphQL level but its payload contains `errors`. */
export class DailyTryMutationError extends DailyTryError {
  readonly errors: MutationErrorEntry[];

  constructor(errors: MutationErrorEntry[]) {
    super(errors.map((error) => error.message).join("; "));
    this.name = "DailyTryMutationError";
    this.errors = errors;
  }
}

/** Thrown when an AI request fails, is rejected, or takes too long. */
export class DailyTryAiError extends DailyTryError {
  /** The backend's error code, `"timeout"` when polling gave up, or `"limit"` when no more follow-up questions are allowed. */
  readonly code: string | null;

  constructor(message: string, code: string | null = null) {
    super(message);
    this.name = "DailyTryAiError";
    this.code = code;
  }
}
