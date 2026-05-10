export interface HttpClient {
  getJson<T>(url: URL): Promise<T>;
  postJson<TBody>(url: URL, body: TBody): Promise<void>;
}
