import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';

import {
  Observable,
  tap,
  finalize,
} from 'rxjs';

import type { Request } from 'express';

interface RequestWithId extends Request {
  requestId?: string;
}

@Injectable()
export class LoggingInterceptor
  implements NestInterceptor {

  private readonly logger = new Logger(
    LoggingInterceptor.name,
  );

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {

    const req = context
      .switchToHttp()
      .getRequest<RequestWithId>();

    const start = Date.now();

    let outcome = 'SUCCESS';

    return next.handle().pipe(

      tap({
        error: () => {
          outcome = 'FAILURE';
        },
      }),

      finalize(() => {

        const duration = Date.now() - start;

        this.logger.log(
          `${req.method} ${req.originalUrl ?? req.url} | ` +
          `handler=${context.getHandler().name} | ` +
          `outcome=${outcome} | ` +
          `duration=${duration}ms | ` +
          `requestId=${req.requestId ?? 'unknown'}`,
        );

      }),
    );
  }
}