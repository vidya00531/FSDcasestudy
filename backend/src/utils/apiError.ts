export class ApiError extends Error {
  public statusCode: number;
  public errors?: Record<string, string>;
  public details?: any;

  constructor(statusCode: number, message: string, errors?: Record<string, string>, details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.details = details;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}
