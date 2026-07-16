import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async handleRequest(requestProps: any): Promise<boolean> {
    const { context } = requestProps;
    
    // Only apply rate limiting for HTTP requests.
    // Skip for RMQ / RPC / WebSockets context.
    if (context.getType() !== 'http') {
      return true;
    }

    return super.handleRequest(requestProps);
  }
}
