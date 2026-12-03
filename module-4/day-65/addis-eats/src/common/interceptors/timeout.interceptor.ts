import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  RequestTimeoutException,
} from '@nestjs/common';

import {
  timeout,
  catchError,
  throwError,
  TimeoutError,
} from 'rxjs';

@Injectable()
export class TimeoutInterceptor
  implements NestInterceptor {

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ) {

    return next.handle().pipe(

      timeout(5000),

      catchError((error: unknown) => {

        if (error instanceof TimeoutError) {
          return throwError(
            () => new RequestTimeoutException(
              'Request took too long',
            ),
          );
        }

        return throwError(() => error);
      }),
    );
  }
}