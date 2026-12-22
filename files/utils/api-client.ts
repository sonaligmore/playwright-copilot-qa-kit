import type { APIRequestContext, APIResponse } from '@playwright/test';

/** Thin wrapper over the `request` fixture for test setup and cleanup. Paths are relative to baseURL. */
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async get(path: string): Promise<APIResponse> {
    return this.request.get(path);
  }

  async post(path: string, data: Record<string, unknown>): Promise<APIResponse> {
    return this.request.post(path, { data });
  }

  async delete(path: string): Promise<APIResponse> {
    return this.request.delete(path);
  }
}
