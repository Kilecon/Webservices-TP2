export interface RedisConnectionOptions {
  db?: number;
  host: string;
  password?: string;
  port: number;
  tls?: Record<string, never>;
  username?: string;
}

export function redisConnection(url: string): RedisConnectionOptions {
  const parsed = new URL(url);
  if (parsed.protocol !== 'redis:' && parsed.protocol !== 'rediss:') {
    throw new Error(`Unsupported Redis URL protocol: ${parsed.protocol}`);
  }

  const defaultPort = parsed.protocol === 'rediss:' ? 6380 : 6379;
  const port = parsed.port ? Number(parsed.port) : defaultPort;
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('Redis URL contains an invalid port');
  }

  const database = parsed.pathname.slice(1);
  if (database && !/^\d+$/.test(database)) {
    throw new Error('Redis URL database path must be a non-negative integer');
  }

  return {
    ...(database ? { db: Number(database) } : {}),
    ...(parsed.password
      ? { password: decodeURIComponent(parsed.password) }
      : {}),
    ...(parsed.username
      ? { username: decodeURIComponent(parsed.username) }
      : {}),
    host: parsed.hostname,
    port,
    ...(parsed.protocol === 'rediss:' ? { tls: {} } : {}),
  };
}
