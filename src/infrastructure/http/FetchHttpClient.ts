import type { HttpClient } from "./HttpClient.js";

export class FetchHttpClient implements HttpClient {
  public constructor(private readonly timeoutMs: number) {}

  public async getJson<T>(url: URL): Promise<T> {
    return this.requestJson<T>(url, { method: "GET" });
  }

  public async postJson<TBody>(url: URL, body: TBody): Promise<void> {
    await this.requestJson<void>(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  private async requestJson<T>(url: URL, init: RequestInit): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });

      if (!response.ok) {
        const responseBody = await response.text().catch(() => "");
        throw new Error(`HTTP ${response.status} from ${url.host}${url.pathname}: ${responseBody.slice(0, 300)}`);
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return (await response.json()) as T;
    } finally {
      clearTimeout(timeout);
    }
  }
}
