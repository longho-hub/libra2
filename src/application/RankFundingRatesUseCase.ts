import type { FundingRate } from "../domain/entities/FundingRate.js";
import type { FundingRateProvider } from "../domain/ports/FundingRateProvider.js";
import type { Logger } from "../domain/ports/Logger.js";

export class RankFundingRatesUseCase {
  public constructor(
    private readonly fundingRateProvider: FundingRateProvider,
    private readonly logger: Logger,
  ) {}

  public async execute(): Promise<FundingRate[]> {
    const rates = await this.fundingRateProvider.getFundingRates();

    const ranked = rates
      .filter((rate) => rate.intervalHours === 1)
      .sort((left, right) => right.absoluteRate - left.absoluteRate || left.symbol.localeCompare(right.symbol));

    this.logger.info("Ranked funding rates.", {
      fetched: rates.length,
      oneHourPairs: ranked.length,
    });

    return ranked;
  }
}
