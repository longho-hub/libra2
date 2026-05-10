import type { FundingRate } from "../entities/FundingRate.js";

export interface FundingRateNotifier {
  sendRankedFundingRates(rates: FundingRate[], generatedAt: Date): Promise<void>;
}
