import type { FundingRate } from "../entities/FundingRate.js";

export interface FundingRateProvider {
  getFundingRates(): Promise<FundingRate[]>;
}
