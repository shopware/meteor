import { HttpClient } from '../../domain/http-client/HttpClient.js';

export class HttpClientUsingFetch implements HttpClient {
  get<TResponse = unknown>(
    url: string,
    headers?: Record<string, string>,
  ): Promise<TResponse> {
    return fetch(url, {
      method: 'GET',
      headers,
    }).then((response) => {
      if (!response.ok) {
        throw new Error(response.statusText);
      }

      return response.json() as TResponse;
    });
  }

  post<TResponse = unknown>(
    url: string,
    body: unknown,
    headers?: Record<string, string>,
  ): Promise<TResponse> {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    }).then(async (response) => {
      if (!response.ok) {
        // The body says which change was rejected, the status text does not
        throw new Error(
          `${response.status} ${response.statusText}: ${await response.text()}`,
        );
      }

      return response.json() as TResponse;
    });
  }
}
