import { HourlyScheduler } from "../../application/HourlyScheduler.js";
import { PublishFundingRatesJob } from "../../application/PublishFundingRatesJob.js";
import { RankFundingRatesUseCase } from "../../application/RankFundingRatesUseCase.js";
import { BinanceFundingRateProvider } from "../binance/BinanceFundingRateProvider.js";
import type { AppConfig } from "../config/AppConfig.js";
import { DiscordFundingRateNotifier } from "../discord/DiscordFundingRateNotifier.js";
import { FetchHttpClient } from "../http/FetchHttpClient.js";
import { ConsoleLogger } from "../logging/ConsoleLogger.js";

export class Container {
  public readonly scheduler: HourlyScheduler;

  public constructor(config: AppConfig) {
    const logger = new ConsoleLogger();
    const httpClient = new FetchHttpClient(config.httpTimeoutMs);
    const fundingRateProvider = new BinanceFundingRateProvider(
      httpClient,
      config.binanceFuturesBaseUrl,
      logger,
    );
    const notifier = new DiscordFundingRateNotifier(httpClient, config.discordWebhookUrl, config.maxDiscordRows);
    const rankFundingRates = new RankFundingRatesUseCase(fundingRateProvider, logger);
    const job = new PublishFundingRatesJob(rankFundingRates, notifier, logger);

    this.scheduler = new HourlyScheduler(
      job,
      {
        intervalMs: config.botIntervalMs,
        runImmediately: config.botRunImmediately,
      },
      logger,
    );
  }
}
