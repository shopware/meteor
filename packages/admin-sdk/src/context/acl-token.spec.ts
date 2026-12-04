import type { handle as handleType } from '../channel';
import type { getAclToken as getAclTokenType } from './index';
import createAclTokenGetter from './acl-token';

let handle: typeof handleType;
let getAclToken: typeof getAclTokenType;

const cleanups: Array<() => void> = [];
function track(remove: () => void): () => void {
  cleanups.push(remove);

  return remove;
}

describe('context getAclToken', () => {
  beforeAll(async () => {
    window.addEventListener('message', (event: MessageEvent) => {
      if (event.origin === '') {
        event.stopImmediatePropagation();
        const eventWithOrigin: MessageEvent = new MessageEvent('message', {
          data: event.data,
          origin: window.location.href,
        });
        window.dispatchEvent(eventWithOrigin);
      }
    });

    const channel = await import('../channel');
    handle = channel.handle;

    const context = await import('./index');
    getAclToken = context.getAclToken;
  });

  afterEach(() => {
    cleanups.splice(0).forEach((remove) => remove());
  });

  it('returns the token and its expiry from the Administration', async () => {
    const aclToken = {
      token: 'header.payload.signature',
      expiresAt: '2026-12-02T12:05:00+00:00',
    };
    track(handle('contextAclToken', () => aclToken));

    await expect(getAclToken()).resolves.toEqual(aclToken);
  });

  it('sends no arguments, so the app cannot choose which app the token is for', async () => {
    const receivedData: Array<unknown> = [];
    track(handle('contextAclToken', (data) => {
      receivedData.push(data);

      return { token: 'header.payload.signature', expiresAt: '2026-12-02T12:05:00+00:00' };
    }));

    await getAclToken({ forceRefresh: true });

    expect(receivedData).toHaveLength(1);
    expect(Object.keys(receivedData[0] as object)).toEqual([]);
  });

  it('rejects when the Administration cannot issue a token', async () => {
    track(handle('contextAclToken', async () => {
      throw new Error('Unable to create ACL token');
    }));

    await expect(getAclToken()).rejects.toThrow('Unable to create ACL token');
  });
});

describe('createAclTokenGetter', () => {
  const now = Date.UTC(2026, 11, 2, 12, 0, 0);
  const lifetimeInSeconds = 300;

  let issuedTokens: number;

  function createToken(claims: Record<string, unknown>): string {
    const encode = (value: object): string => Buffer.from(JSON.stringify(value)).toString('base64url');

    return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ extra: '>>>???', ...claims })}.signature`;
  }

  function issueAclToken(issuedAt = now / 1000, lifetime = lifetimeInSeconds): { token: string, expiresAt: string } {
    issuedTokens += 1;

    return {
      token: createToken({ iat: issuedAt, exp: issuedAt + lifetime, jti: `token-${issuedTokens}` }),
      expiresAt: new Date((issuedAt + lifetime) * 1000).toISOString(),
    };
  }

  function advanceSeconds(seconds: number): void {
    jest.advanceTimersByTime(seconds * 1000);
  }

  beforeEach(() => {
    issuedTokens = 0;
    jest.useFakeTimers();
    jest.setSystemTime(now);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('requests a token without arguments', async () => {
    const requestAclToken = jest.fn(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    await getAclToken({ forceRefresh: true });

    expect(requestAclToken).toHaveBeenCalledTimes(1);
    expect(requestAclToken).toHaveBeenCalledWith();
  });

  it('reuses the token while more than a minute of its lifetime is left', async () => {
    const requestAclToken = jest.fn(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    const first = await getAclToken();
    advanceSeconds(239);
    const second = await getAclToken();

    expect(second).toBe(first);
    expect(requestAclToken).toHaveBeenCalledTimes(1);
  });

  it('requests a new token once a minute or less of the lifetime is left', async () => {
    const requestAclToken = jest.fn(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    const first = await getAclToken();
    advanceSeconds(240);
    const second = await getAclToken();

    expect(second).not.toBe(first);
    expect(requestAclToken).toHaveBeenCalledTimes(2);
  });

  it('reuses the new token after a refresh', async () => {
    const requestAclToken = jest.fn(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    await getAclToken();
    advanceSeconds(250);
    const refreshed = await getAclToken();
    advanceSeconds(100);

    await expect(getAclToken()).resolves.toBe(refreshed);
    expect(requestAclToken).toHaveBeenCalledTimes(2);
  });

  it('counts the lifetime from the token, not from expiresAt', async () => {
    const requestAclToken = jest.fn(async () => ({
      ...issueAclToken(),
      expiresAt: '2099-01-01T00:00:00+00:00',
    }));
    const getAclToken = createAclTokenGetter(requestAclToken);

    await getAclToken();
    advanceSeconds(250);
    await getAclToken();

    expect(requestAclToken).toHaveBeenCalledTimes(2);
  });

  it('counts the lifetime from the arrival of the token, not from the clock of the browser', async () => {
    const shopClockBehindByOneHour = now / 1000 - 3600;
    const requestAclToken = jest.fn(async () => issueAclToken(shopClockBehindByOneHour));
    const getAclToken = createAclTokenGetter(requestAclToken);

    await getAclToken();
    advanceSeconds(239);
    await getAclToken();
    expect(requestAclToken).toHaveBeenCalledTimes(1);

    advanceSeconds(1);
    await getAclToken();
    expect(requestAclToken).toHaveBeenCalledTimes(2);
  });

  it('shares one request between parallel calls', async () => {
    const requestAclToken = jest.fn(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    const [first, second, third] = await Promise.all([getAclToken(), getAclToken(), getAclToken()]);

    expect(requestAclToken).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
    expect(third).toBe(first);
  });

  it('does not cache a rejected request', async () => {
    const requestAclToken = jest.fn()
      .mockRejectedValueOnce(new Error('Unable to create ACL token'))
      .mockImplementation(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    const parallelCalls = Promise.allSettled([getAclToken(), getAclToken()]);
    await expect(parallelCalls).resolves.toEqual([
      expect.objectContaining({ status: 'rejected' }),
      expect.objectContaining({ status: 'rejected' }),
    ]);
    expect(requestAclToken).toHaveBeenCalledTimes(1);

    const aclToken = await getAclToken();

    expect(aclToken.token).toEqual(expect.any(String));
    expect(requestAclToken).toHaveBeenCalledTimes(2);
  });

  it('replaces the cached token when a refresh is forced', async () => {
    const requestAclToken = jest.fn(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    const first = await getAclToken();
    const forced = await getAclToken({ forceRefresh: true });

    expect(forced).not.toBe(first);
    await expect(getAclToken()).resolves.toBe(forced);
    expect(requestAclToken).toHaveBeenCalledTimes(2);
  });

  it('forgets the cached token even when the forced refresh fails', async () => {
    const requestAclToken = jest.fn()
      .mockImplementationOnce(async () => issueAclToken())
      .mockRejectedValueOnce(new Error('Unable to create ACL token'))
      .mockImplementation(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    const first = await getAclToken();
    await expect(getAclToken({ forceRefresh: true })).rejects.toThrow('Unable to create ACL token');
    const next = await getAclToken();

    expect(next).not.toBe(first);
    expect(requestAclToken).toHaveBeenCalledTimes(3);
  });

  it('shares one request between parallel forced refreshes', async () => {
    const requestAclToken = jest.fn(async () => issueAclToken());
    const getAclToken = createAclTokenGetter(requestAclToken);

    await getAclToken();
    await Promise.all([
      getAclToken({ forceRefresh: true }),
      getAclToken({ forceRefresh: true }),
    ]);

    expect(requestAclToken).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['is not a JWT', () => 'not-a-jwt'],
    ['has a payload that is not JSON', () => `header.${Buffer.from('not json').toString('base64url')}.signature`],
    ['has no iat', () => createToken({ exp: now / 1000 + lifetimeInSeconds })],
    ['has no exp', () => createToken({ iat: now / 1000 })],
    ['has a string as exp', () => createToken({ iat: now / 1000, exp: 'tomorrow' })],
    ['expires before it was issued', () => createToken({ iat: now / 1000, exp: now / 1000 - 10 })],
    ['lives for a minute or less', () => createToken({ iat: now / 1000, exp: now / 1000 + 60 })],
  ])('does not reuse a token that %s', async (_description, createUnusableToken) => {
    const requestAclToken = jest.fn(async () => ({
      token: createUnusableToken(),
      expiresAt: '2026-12-02T12:05:00+00:00',
    }));
    const getAclToken = createAclTokenGetter(requestAclToken);

    await getAclToken();
    await getAclToken();

    expect(requestAclToken).toHaveBeenCalledTimes(2);
  });

  it('still shares one request between parallel calls for a token it cannot reuse', async () => {
    const requestAclToken = jest.fn(async () => ({
      token: 'not-a-jwt',
      expiresAt: '2026-12-02T12:05:00+00:00',
    }));
    const getAclToken = createAclTokenGetter(requestAclToken);

    await Promise.all([getAclToken(), getAclToken()]);

    expect(requestAclToken).toHaveBeenCalledTimes(1);
  });
});
