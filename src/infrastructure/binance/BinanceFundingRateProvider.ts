import { FundingRate } from "../../domain/entities/FundingRate.js";
import type { FundingRateProvider } from "../../domain/ports/FundingRateProvider.js";
import type { Logger } from "../../domain/ports/Logger.js";
import type { HttpClient } from "../http/HttpClient.js";

interface BinancePremiumIndexResponse {
  symbol: string;
  lastFundingRate: string;
  nextFundingTime: number;
}

interface BinanceFundingInfoResponse {
  symbol: string;
  fundingIntervalHours: number;
}

export class BinanceFundingRateProvider implements FundingRateProvider {
  public constructor(
    private readonly httpClient: HttpClient,
    private readonly baseUrl: string,
    private readonly logger: Logger,
  ) {}

  public async getFundingRates(): Promise<FundingRate[]> {
    const [premiumIndexes, fundingInfo] = await Promise.all([
      this.httpClient.getJson<BinancePremiumIndexResponse[]>(this.url("/fapi/v1/premiumIndex")),
      this.httpClient.getJson<BinanceFundingInfoResponse[]>(this.url("/fapi/v1/fundingInfo")),
    ]);

    const intervalsBySymbol = new Map<string, number>();
    for (const item of fundingInfo) {
      if (typeof item.symbol === "string" && Number.isInteger(item.fundingIntervalHours)) {
        intervalsBySymbol.set(item.symbol, item.fundingIntervalHours);
      }
    }

    const rates: FundingRate[] = [];
    for (const item of premiumIndexes) {
      const intervalHours = intervalsBySymbol.get(item.symbol);
      if (!intervalHours) {
        continue;
      }

      const rate = Number.parseFloat(item.lastFundingRate);
      if (!Number.isFinite(rate) || item.nextFundingTime <= 0) {
        continue;
      }

      rates.push(new FundingRate(item.symbol, rate, new Date(item.nextFundingTime), intervalHours));
    }

    this.logger.info("Fetched Binance funding data.", {
      premiumIndexRows: premiumIndexes.length,
      fundingInfoRows: fundingInfo.length,
      matchedRows: rates.length,
    });

    return rates;
  }

  private url(pathname: string): URL {
    const url = new URL(this.baseUrl);
    url.pathname = pathname;
    return url;
  }
}
