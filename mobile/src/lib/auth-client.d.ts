export interface MobileUser { id: string; email: string; name?: string; }
export function authenticate(base: string, email: string, password: string, fetchImpl?: typeof fetch, signal?: AbortSignal): Promise<{ token: string; user: MobileUser }>;
