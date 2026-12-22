
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {

    console.error('ACTUAL API ERROR:', exception);
    
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : null;

    const message =
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
        ? exceptionResponse.message
        : 'Internal server error';

    const errorCodes: Record<number, string> = {
      400: 'bad_request',
      401: 'unauthenticated',
      403: 'forbidden',
      404: 'not_found',
      409: 'conflict',
      422: 'validation_error',
      429: 'rate_limited',
    };

    const errorMessage = Array.isArray(message)
      ? 'Validation failed'
      : typeof message === 'string'
        ? message
        : 'Request failed';

    const details = Array.isArray(message)
      ? message.map((item: string) => ({ message: item }))
      : [];

    response.status(status).json({
      error: {
        code: errorCodes[status] ?? 'internal_server_error',
        message: errorMessage,
        details,
      },
    });
  }
}
