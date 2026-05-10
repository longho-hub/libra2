import "dotenv/config";
import type { AppConfig } from "./AppConfig.js";

const DEFAULT_INTERVAL_MS = 60 * 60 * 1000;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    discordWebhookUrl: readRequired(env, "DISCORD_WEBHOOK_URL"),
    binanceFuturesBaseUrl: readOptional(env, "BINANCE_FUTURES_BASE_URL", "https://fapi.binance.com"),
    botRunImmediately: readBoolean(env, "BOT_RUN_IMMEDIATELY", true),
    botIntervalMs: readInteger(env, "BOT_INTERVAL_MS", DEFAULT_INTERVAL_MS),
    httpTimeoutMs: readInteger(env, "HTTP_TIMEOUT_MS", 15_000),
    maxDiscordRows: readInteger(env, "MAX_DISCORD_ROWS", 30),
  };
}

function readRequired(env: NodeJS.ProcessEnv, key: string): string {
  const value = env[key]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

function readOptional(env: NodeJS.ProcessEnv, key: string, fallback: string): string {
  const value = env[key]?.trim();
  return value || fallback;
}

function readInteger(env: NodeJS.ProcessEnv, key: string, fallback: number): number {
  const raw = env[key]?.trim();
  if (!raw) {
    return fallback;
  }

  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${key} must be a positive integer.`);
  }

  return value;
}

function readBoolean(env: NodeJS.ProcessEnv, key: string, fallback: boolean): boolean {
  const raw = env[key]?.trim().toLowerCase();
  if (!raw) {
    return fallback;
  }

  if (["1", "true", "yes", "y"].includes(raw)) {
    return true;
  }

  if (["0", "false", "no", "n"].includes(raw)) {
    return false;
  }

  throw new Error(`${key} must be a boolean.`);
}
