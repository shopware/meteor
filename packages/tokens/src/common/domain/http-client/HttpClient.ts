export interface HttpClient {
  get<TResponse = unknown>(
    url: string,
    headers?: Record<string, string>,
  ): Promise<TResponse>;
  post<TResponse = unknown>(
    url: string,
    body: unknown,
    headers?: Record<string, string>,
  ): Promise<TResponse>;
}
