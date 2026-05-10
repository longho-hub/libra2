import type { FundingRate } from "../../domain/entities/FundingRate.js";
import type { FundingRateNotifier } from "../../domain/ports/FundingRateNotifier.js";
import type { HttpClient } from "../http/HttpClient.js";

interface DiscordWebhookPayload {
  content: string;
  allowed_mentions: {
    parse: string[];
  };
}

export class DiscordFundingRateNotifier implements FundingRateNotifier {
  public constructor(
    private readonly httpClient: HttpClient,
    private readonly webhookUrl: string,
    private readonly maxRows: number,
  ) {}

  public async sendRankedFundingRates(rates: FundingRate[], generatedAt: Date): Promise<void> {
    const content = this.formatMessage(rates, generatedAt);
    const chunks = splitDiscordMessage(content);

    for (const chunk of chunks) {
      await this.httpClient.postJson<DiscordWebhookPayload>(new URL(this.webhookUrl), {
        content: chunk,
        allowed_mentions: { parse: [] },
      });
    }
  }

  private formatMessage(rates: FundingRate[], generatedAt: Date): string {
    const header = [
      "**Binance 1h Funding Rate Ranking**",
      `Generated: ${generatedAt.toISOString()}`,
      "Sorted by absolute funding rate descending.",
      "",
    ];

    if (rates.length === 0) {
      return [...header, "No Binance USD-M symbols currently reported with a 1-hour funding interval."].join("\n");
    }

    const rows = rates.slice(0, this.maxRows).map((rate, index) => {
      const rank = String(index + 1).padStart(2, "0");
      const signedRate = `${rate.ratePercent >= 0 ? "+" : ""}${rate.ratePercent.toFixed(4)}%`;
      return `${rank}. ${rate.symbol} | ${signedRate} | next ${rate.nextFundingTime.toISOString()}`;
    });

    const footer = rates.length > this.maxRows ? [``, `Showing top ${this.maxRows} of ${rates.length} pairs.`] : [];
    return [...header, ...rows, ...footer].join("\n");
  }
}

function splitDiscordMessage(message: string, maxLength = 1900): string[] {
  if (message.length <= maxLength) {
    return [message];
  }

  const chunks: string[] = [];
  let current = "";

  for (const line of message.split("\n")) {
    const candidate = current ? `${current}\n${line}` : line;
    if (candidate.length > maxLength) {
      if (current) {
        chunks.push(current);
      }
      current = line;
    } else {
      current = candidate;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}
