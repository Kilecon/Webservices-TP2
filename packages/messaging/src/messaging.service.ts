import type { MessageMap, Subject } from '@recipes/contracts';

import {
  AckPolicy,
  type ConsumerMessages,
  jetstream,
  JetStreamApiCodes,
  JetStreamApiError,
  type JetStreamClient,
  jetstreamManager,
} from '@nats-io/jetstream';
import { connect, type NatsConnection } from '@nats-io/transport-node';
import {
  Inject,
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';

export const MESSAGING_OPTIONS = Symbol('MESSAGING_OPTIONS');
export const EVENTS_STREAM = 'EVENTS';
const MAX_AGE = 7 * 24 * 60 * 60 * 1_000_000_000;
const messageSubjects = ['recipe.*', 'text.*'];

export interface MessagingOptions {
  service: string;
  servers: string | string[];
}

export type Handler<S extends Subject> = (data: MessageMap[S]) => Promise<void>;

@Injectable()
export class MessagingService implements OnModuleInit, OnModuleDestroy {
  private readonly decoder = new TextDecoder();
  private readonly encoder = new TextEncoder();
  private readonly logger = new Logger(MessagingService.name);
  private connection: NatsConnection | undefined;
  private jetstream: JetStreamClient | undefined;

  constructor(
    @Inject(MESSAGING_OPTIONS) private readonly options: MessagingOptions,
  ) {}

  async onModuleInit(): Promise<void> {
    const connection = await connect({ servers: this.options.servers });
    try {
      const manager = await jetstreamManager(connection);
      try {
        await manager.streams.info(EVENTS_STREAM);
      } catch (error) {
        if (!isStreamMissing(error)) throw error;
        try {
          await manager.streams.add({
            max_age: MAX_AGE,
            name: EVENTS_STREAM,
            subjects: messageSubjects,
          });
        } catch (createError) {
          try {
            await manager.streams.info(EVENTS_STREAM);
          } catch {
            throw createError;
          }
        }
      }

      const stream = await manager.streams.info(EVENTS_STREAM);
      if (
        stream.config.max_age !== MAX_AGE ||
        !messageSubjects.every((subject) =>
          stream.config.subjects.includes(subject),
        )
      ) {
        await manager.streams.update(EVENTS_STREAM, {
          max_age: MAX_AGE,
          subjects: messageSubjects,
        });
      }

      this.connection = connection;
      this.jetstream = jetstream(connection);
    } catch (error) {
      await connection.close();
      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.connection?.drain();
  }

  async publish<S extends Subject>(
    subject: S,
    message: MessageMap[S],
  ): Promise<void> {
    const encoded = JSON.stringify(message);
    await this.getJetStream().publish(subject, this.encoder.encode(encoded));
  }

  async consume<S extends Subject>(
    subject: S,
    handler: Handler<S>,
  ): Promise<void> {
    const durable = `${this.options.service}-${subject.replaceAll('.', '-')}`;
    const manager = await jetstreamManager(this.getConnection());
    await manager.consumers.addOrUpdate(EVENTS_STREAM, {
      ack_policy: AckPolicy.Explicit,
      durable_name: durable,
      filter_subject: subject,
    });

    const consumer = await this.getJetStream().consumers.get(
      EVENTS_STREAM,
      durable,
    );
    const messages = await consumer.consume();
    this.logger.log(`Consuming ${subject} as ${durable}`);
    void this.handleMessages(subject, messages, handler).catch(
      (error: unknown) => {
        this.logger.error(
          `Consumer for ${subject} stopped unexpectedly`,
          error instanceof Error ? error.stack : String(error),
        );
      },
    );
  }

  private async handleMessages<S extends Subject>(
    subject: S,
    messages: ConsumerMessages,
    handler: Handler<S>,
  ): Promise<void> {
    for await (const message of messages) {
      try {
        const event = JSON.parse(
          this.decoder.decode(message.data),
        ) as MessageMap[S];
        await handler(event);
        message.ack();
      } catch (error) {
        this.logger.error(
          `Handler for ${subject} failed; message will be retried in 5 seconds`,
          error instanceof Error ? error.stack : String(error),
        );
        message.nak(5_000_000_000);
      }
    }
  }

  private getConnection(): NatsConnection {
    if (!this.connection) throw new Error('NATS connection is not initialized');

    return this.connection;
  }

  private getJetStream(): JetStreamClient {
    if (!this.jetstream) throw new Error('JetStream is not initialized');

    return this.jetstream;
  }
}

function isStreamMissing(error: unknown): boolean {
  return (
    error instanceof JetStreamApiError &&
    error.code === JetStreamApiCodes.StreamNotFound
  );
}
