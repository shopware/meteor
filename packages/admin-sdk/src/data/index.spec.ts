import { handle } from '../channel';
import { notifyEntitiesChanged } from './index';
import type { EntityChange, EntityChangeOperation } from './index';

const PRODUCT_IDS = ['0190f0a3c6f97a3c9c2d5b1e0f6a7b81', '0190f0a3c6f97a3c9c2d5b1e0f6a7b82'];
const MANUFACTURER_ID = '0190f0a3c6f97a3c9c2d5b1e0f6a7b83';

describe('data.notifyEntitiesChanged', () => {
  it('sends the changed entities to the Administration as a dataNotifyEntitiesChanged message', async () => {
    const changes: EntityChange[] = [
      { entity: 'product', ids: PRODUCT_IDS, operation: 'upsert' },
      { entity: 'product_manufacturer', ids: [MANUFACTURER_ID], operation: 'delete' },
    ];
    const receivedPayloads: unknown[] = [];
    const stopHandling = handle('dataNotifyEntitiesChanged', (payload) => {
      receivedPayloads.push(payload);
    });

    await notifyEntitiesChanged({ changes });
    stopHandling();

    expect(receivedPayloads).toEqual([{ changes }]);
  });

  it('allows only upsert and delete as the operation (checked by lint:types)', async () => {
    const stopHandling = handle('dataNotifyEntitiesChanged', () => undefined);

    // Fails the test if no handler answers the message
    await notifyEntitiesChanged({
      changes: [
        { entity: 'product', ids: PRODUCT_IDS, operation: 'upsert' },
        { entity: 'product', ids: PRODUCT_IDS, operation: 'delete' },
      ],
    });
    stopHandling();

    // @ts-expect-error - created and updated records are both reported as an upsert
    'update' satisfies EntityChangeOperation;
  });
});
