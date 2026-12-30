import flushPromises from 'flush-promises';
import type { publish as publishType } from '../channel';
import type { subscribeRouteChange as subscribeRouteChangeType } from './index';

let publish: typeof publishType;
let subscribeRouteChange: typeof subscribeRouteChangeType;

// Track subscriptions so a failing assertion cannot leak listeners into the next test
const cleanups: Array<() => void> = [];
function track(remove: () => void): () => void {
  cleanups.push(remove);

  return remove;
}

describe('window route change', () => {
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
    publish = channel.publish;

    const adminWindow = await import('./index');
    subscribeRouteChange = adminWindow.subscribeRouteChange;

    // Like an app on load, the window registers itself before the first route change is published
    await flushPromises();
  });

  afterEach(() => {
    cleanups.splice(0).forEach((remove) => remove());
  });

  it('notifies subscribers about every published route change with its path', async () => {
    const receivedRoutes: Array<{ path: string }> = [];
    track(subscribeRouteChange((route) => {
      receivedRoutes.push(route);
    }));

    publish('windowRouteChange', { path: '/sw/product/index' });
    await flushPromises();

    publish('windowRouteChange', { path: '/sw/order/detail/a1b2c3/general' });
    await flushPromises();

    expect(receivedRoutes).toEqual([
      { path: '/sw/product/index' },
      { path: '/sw/order/detail/a1b2c3/general' },
    ]);
  });

  it('stops notifying after unsubscribing', async () => {
    const subscriber = jest.fn();
    const unsubscribe = track(subscribeRouteChange(subscriber));

    publish('windowRouteChange', { path: '/sw/product/index' });
    await flushPromises();
    expect(subscriber).toHaveBeenCalledTimes(1);

    unsubscribe();

    publish('windowRouteChange', { path: '/sw/customer/index' });
    await flushPromises();
    expect(subscriber).toHaveBeenCalledTimes(1);
  });
});
