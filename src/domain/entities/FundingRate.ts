export class FundingRate {
  public constructor(
    public readonly symbol: string,
    public readonly rate: number,
    public readonly nextFundingTime: Date,
    public readonly intervalHours: number,
  ) {
    if (!symbol.trim()) {
      throw new Error("FundingRate symbol is required.");
    }

    if (!Number.isFinite(rate)) {
      throw new Error(`FundingRate rate must be finite for ${symbol}.`);
    }

    if (!Number.isInteger(intervalHours) || intervalHours <= 0) {
      throw new Error(`FundingRate intervalHours must be a positive integer for ${symbol}.`);
    }
  }

  public get absoluteRate(): number {
    return Math.abs(this.rate);
  }

  public get ratePercent(): number {
    return this.rate * 100;
  }
}
