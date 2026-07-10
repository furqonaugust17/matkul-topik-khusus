import { Logger } from '@nestjs/common';
import { Nack } from '@golevelup/nestjs-rabbitmq';
import { Cache } from 'cache-manager';
import { BaseEventPayload } from './rabbitmq-producer.service';

export abstract class BaseConsumer {
  protected abstract readonly logger: Logger;

  constructor(protected readonly cacheManager: Cache) {}

  abstract handle(payload: any): Promise<void>;

  async consume(event: BaseEventPayload): Promise<void | Nack> {
    if (!event || !event.messageId) {
      this.logger.warn(
        'Received message without messageId, skipping idempotency check.',
      );
      return await this.processWithRetry(event?.payload, 0); // No idempotency if no messageId
    }

    const { messageId, payload } = event;
    const idempotencyKey = `processed_message:${messageId}`;

    // Check idempotency
    const alreadyProcessed = await this.cacheManager.get(idempotencyKey);
    if (alreadyProcessed) {
      this.logger.debug(
        `Duplicate message detected: ${messageId}. Skipping processing.`,
      );
      return;
    }

    try {
      await this.processWithRetry(payload, messageId);
      // Save idempotency key after successful processing
      // TTL 24 hours (cache-manager v5+ uses milliseconds)
      await this.cacheManager.set(idempotencyKey, true, 24 * 60 * 60 * 1000);
      this.logger.debug(
        `Message successfully processed and saved to idempotency store: ${messageId}`,
      );
    } catch (error) {
      this.logger.error(
        `Message ${messageId} failed after max retries. Sending to DLQ.`,
        error.stack,
      );
      // Send to DLQ by returning Nack with requeue = false
      return new Nack(false);
    }
  }

  private async processWithRetry(
    payload: any,
    messageId: string | number,
  ): Promise<void> {
    const retries = [1000, 5000, 30000]; // 1s, 5s, 30s
    let attempt = 0;

    while (true) {
      try {
        await this.handle(payload);
        return; // Success
      } catch (error) {
        if (attempt >= retries.length) {
          throw error; // Max retries exceeded
        }

        const delay = retries[attempt];
        this.logger.warn(
          `Error processing message ${messageId}: ${error.message}. Retrying in ${delay}ms... (Attempt ${attempt + 1})`,
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        attempt++;
      }
    }
  }
}
