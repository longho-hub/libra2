import type { Logger } from "../domain/ports/Logger.js";
import type { PublishFundingRatesJob } from "./PublishFundingRatesJob.js";

export interface SchedulerOptions {
  intervalMs: number;
  runImmediately: boolean;
}

export class HourlyScheduler {
  private timer: NodeJS.Timeout | undefined;
  private isRunning = false;

  public constructor(
    private readonly job: PublishFundingRatesJob,
    private readonly options: SchedulerOptions,
    private readonly logger: Logger,
  ) {}

  public start(): void {
    if (this.timer) {
      return;
    }

    this.logger.info("Starting scheduler.", {
      intervalMs: this.options.intervalMs,
      runImmediately: this.options.runImmediately,
    });

    if (this.options.runImmediately) {
      void this.runOnce();
    }

    this.timer = setInterval(() => {
      void this.runOnce();
    }, this.options.intervalMs);
  }

  public stop(): void {
    if (!this.timer) {
      return;
    }

    clearInterval(this.timer);
    this.timer = undefined;
    this.logger.info("Stopped scheduler.");
  }

  private async runOnce(): Promise<void> {
    if (this.isRunning) {
      this.logger.warn("Skipping scheduled run because previous run is still active.");
      return;
    }

    this.isRunning = true;
    try {
      await this.job.run();
    } catch (error) {
      this.logger.error("Funding-rate job failed.", {
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      this.isRunning = false;
    }
  }
}
