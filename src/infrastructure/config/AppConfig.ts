export interface AppConfig {
  discordWebhookUrl: string;
  binanceFuturesBaseUrl: string;
  botRunImmediately: boolean;
  botIntervalMs: number;
  httpTimeoutMs: number;
  maxDiscordRows: number;
}
