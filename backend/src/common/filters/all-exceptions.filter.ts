import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctxType = host.getType();
    let requestUrl = 'unknown';
    let requestMethod = 'unknown';
    let response: any = null;

    if (ctxType === 'http') {
      const ctx = host.switchToHttp();
      response = ctx.getResponse<Response>();
      const request = ctx.getRequest<Request>();
      requestUrl = request.url;
      requestMethod = request.method;
    }

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: any = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || exception.message;
        error = (exceptionResponse as any).error || exception.name;
      } else {
        message = exceptionResponse;
        error = exception.name;
      }
    } else if (exception instanceof Error) {
      // Obscure the message to prevent exposing technical details
      message = 'Terjadi kesalahan internal pada server. Silakan coba lagi nanti.';
      error = 'Internal Server Error';
    }

    // Always sanitize 500 errors even if they come from HttpException
    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      message = 'Terjadi kesalahan sistem internal. Silakan coba beberapa saat lagi.';
    }

    const errorResponse = {
      statusCode: status,
      message: Array.isArray(message) ? message[0] : message,
      error,
      timestamp: new Date().toISOString(),
      path: requestUrl,
    };

    // Log the error
    this.logger.error(
      `${requestMethod} ${requestUrl} ${status} - ${JSON.stringify(errorResponse)}`,
      exception instanceof Error ? exception.stack : '',
    );

    if (ctxType === 'http' && response) {
      response.status(status).json(errorResponse);
    }
  }
}
