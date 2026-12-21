import type { contextAclToken } from './index';

type AclToken = contextAclToken['responseType'];

type CachedAclToken = {
  aclToken: AclToken,
  validUntil: number,
}

export type GetAclTokenOptions = {
  forceRefresh?: boolean,
}

const REFRESH_MARGIN_IN_MS = 60 * 1000;

export default function createAclTokenGetter(
  requestAclToken: () => Promise<AclToken>
): (options?: GetAclTokenOptions) => Promise<AclToken> {
  let cached: CachedAclToken | null = null;
  let pending: Promise<AclToken> | null = null;

  async function fetchAclToken(): Promise<AclToken> {
    const aclToken = await requestAclToken();
    const receivedAt = Date.now();
    const lifetimeInMs = readLifetimeInMs(aclToken.token);

    cached = lifetimeInMs === null ? null : { aclToken, validUntil: receivedAt + lifetimeInMs };

    return aclToken;
  }

  return (options: GetAclTokenOptions = {}): Promise<AclToken> => {
    if (options.forceRefresh) {
      cached = null;
    }

    if (cached && cached.validUntil - Date.now() > REFRESH_MARGIN_IN_MS) {
      return Promise.resolve(cached.aclToken);
    }

    if (!pending) {
      pending = fetchAclToken().finally(() => {
        pending = null;
      });
    }

    return pending;
  };
}

function readLifetimeInMs(token: string): number | null {
  try {
    const payload = JSON.parse(decodeBase64Url(token.split('.')[1])) as { iat?: unknown, exp?: unknown };

    if (typeof payload.iat !== 'number' || typeof payload.exp !== 'number') {
      return null;
    }

    const lifetimeInMs = (payload.exp - payload.iat) * 1000;

    return Number.isFinite(lifetimeInMs) && lifetimeInMs > 0 ? lifetimeInMs : null;
  } catch {
    return null;
  }
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');

  return atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
}
