import type { FundingRateNotifier } from "../domain/ports/FundingRateNotifier.js";
import type { Logger } from "../domain/ports/Logger.js";
import type { RankFundingRatesUseCase } from "./RankFundingRatesUseCase.js";

export class PublishFundingRatesJob {
  public constructor(
    private readonly rankFundingRates: RankFundingRatesUseCase,
    private readonly notifier: FundingRateNotifier,
    private readonly logger: Logger,
  ) {}

  public async run(): Promise<void> {
    const generatedAt = new Date();
    this.logger.info("Starting funding-rate publish job.", { generatedAt: generatedAt.toISOString() });

    const rankedRates = await this.rankFundingRates.execute();
    await this.notifier.sendRankedFundingRates(rankedRates, generatedAt);

    this.logger.info("Completed funding-rate publish job.", {
      publishedRows: rankedRates.length,
    });
  }
}
