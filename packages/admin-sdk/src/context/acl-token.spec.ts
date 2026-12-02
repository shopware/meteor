import type { handle as handleType } from '../channel';
import type { getAclToken as getAclTokenType } from './index';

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

    await getAclToken();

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
