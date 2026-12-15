export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
  static badRequest(msg, code = 'BAD_REQUEST', details) { return new AppError(400, code, msg, details); }
  static unauthorized(msg = 'Authentication required.') { return new AppError(401, 'UNAUTHORIZED', msg); }
  static forbidden(msg, code = 'FORBIDDEN') { return new AppError(403, code, msg); }
  static notFound(msg = 'Not found.') { return new AppError(404, 'NOT_FOUND', msg); }
  static conflict(msg, code = 'CONFLICT') { return new AppError(409, code, msg); }
}
