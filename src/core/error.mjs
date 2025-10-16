/**
 * Authentication Error (401)
 */
export class AuthenticationError extends Error {
  constructor(message = 'Unauthorized') {
    super(message);
    this.name = 'AuthenticationError';
    this.statusCode = 401;
  }
}

/**
 * Forbidden Error (403)
 */
export class ForbiddenError extends Error {
  constructor(message = 'Forbidden') {
    super(message);
    this.name = 'ForbiddenError';
    this.statusCode = 403;
  }
}

/**
 * Validation Error (400)
 */
export class ValidationError extends Error {
  constructor(message = 'Bad Request') {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
  }
}

/**
 * Server Error (500)
 */
export class ServerError extends Error {
  constructor(message = 'Internal Server Error') {
    super(message);
    this.name = 'ServerError';
    this.statusCode = 500;
  }
}
