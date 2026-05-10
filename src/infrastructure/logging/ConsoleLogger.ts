import type { Logger } from "../../domain/ports/Logger.js";

export class ConsoleLogger implements Logger {
  public info(message: string, context?: Record<string, unknown>): void {
    this.write("info", message, context);
  }

  public warn(message: string, context?: Record<string, unknown>): void {
    this.write("warn", message, context);
  }

  public error(message: string, context?: Record<string, unknown>): void {
    this.write("error", message, context);
  }

  private write(level: "info" | "warn" | "error", message: string, context?: Record<string, unknown>): void {
    const payload = {
      level,
      message,
      timestamp: new Date().toISOString(),
      ...context,
    };

    const serialized = JSON.stringify(payload);
    if (level === "error") {
      console.error(serialized);
      return;
    }

    if (level === "warn") {
      console.warn(serialized);
      return;
    }

    console.log(serialized);
  }
}
