import type { MessageMap, Subject } from '@recipes/contracts';

import {
  AckPolicy,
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
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';

export const MESSAGING_OPTIONS = Symbol('MESSAGING_OPTIONS');
export const EVENTS_STREAM = 'RECIPE_EVENTS';
const messageSubjects = ['recipe.*', 'text.*'];

export interface MessagingOptions {
  servers: string | string[];
}

@Injectable()
export class MessagingService implements OnModuleInit, OnModuleDestroy {
  private readonly decoder = new TextDecoder();
  private readonly encoder = new TextEncoder();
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
        await manager.streams.add({
          name: EVENTS_STREAM,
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
    durable: string,
    handler: (message: MessageMap[S]) => Promise<void>,
  ): Promise<void> {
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
    for await (const message of messages) {
      const event = JSON.parse(
        this.decoder.decode(message.data),
      ) as MessageMap[S];
      await handler(event);

      message.ack();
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
