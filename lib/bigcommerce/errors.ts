/** One error type for both APIs, carrying what is needed to trace a failure:
 *  which operation, which HTTP status, and the raw error body. */
export class StorefrontError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly operation: string,
    readonly details: unknown = undefined,
  ) {
    super(`${operation} failed (${status}): ${message}`);
    this.name = "StorefrontError";
  }
}
