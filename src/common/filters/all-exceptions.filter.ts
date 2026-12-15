import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

const HTTP_ERROR_LABELS: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'Bad Request',
  [HttpStatus.NOT_FOUND]: 'Not Found',
  [HttpStatus.CONFLICT]: 'Conflict',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'Internal Server Error',
};

/**
 * Normalizes all HTTP and unexpected errors into `{ statusCode, message: string[], error }`.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();

      let message: string[];
      let error = HTTP_ERROR_LABELS[status] ?? 'Error';

      if (typeof body === 'string') {
        message = [body];
      } else if (typeof body === 'object' && body !== null) {
        const record = body as Record<string, unknown>;
        if (Array.isArray(record.message)) {
          message = record.message.map((item) => String(item));
        } else if (typeof record.message === 'string') {
          message = [record.message];
        } else {
          message = [exception.message];
        }
        if (typeof record.error === 'string') {
          error = record.error;
        }
      } else {
        message = [exception.message];
      }

      response.status(status).json({
        statusCode: status,
        message,
        error,
      });
      return;
    }

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: ['Lỗi hệ thống'],
      error: 'Internal Server Error',
    });
  }
}
