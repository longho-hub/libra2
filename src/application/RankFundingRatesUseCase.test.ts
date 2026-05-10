import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FundingRate } from "../domain/entities/FundingRate.js";
import type { FundingRateProvider } from "../domain/ports/FundingRateProvider.js";
import type { Logger } from "../domain/ports/Logger.js";
import { RankFundingRatesUseCase } from "./RankFundingRatesUseCase.js";

const logger: Logger = {
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};

void describe("RankFundingRatesUseCase", () => {
  void it("filters one-hour intervals and sorts by absolute rate descending", async () => {
    const provider: FundingRateProvider = {
      getFundingRates: async () => [
        new FundingRate("BTCUSDT", 0.0001, new Date("2026-01-01T00:00:00.000Z"), 8),
        new FundingRate("ETHUSDT", -0.003, new Date("2026-01-01T00:00:00.000Z"), 1),
        new FundingRate("SOLUSDT", 0.004, new Date("2026-01-01T00:00:00.000Z"), 1),
      ],
    };

    const useCase = new RankFundingRatesUseCase(provider, logger);

    const ranked = await useCase.execute();

    assert.deepEqual(
      ranked.map((rate) => rate.symbol),
      ["SOLUSDT", "ETHUSDT"],
    );
  });
});
