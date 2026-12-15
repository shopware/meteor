import { handle } from '../channel';
import { notifyEntitiesChanged } from './index';

type EntityChange = Parameters<typeof notifyEntitiesChanged>[0]['changes'][number];

const PRODUCT_IDS = ['0190f0a3c6f97a3c9c2d5b1e0f6a7b81', '0190f0a3c6f97a3c9c2d5b1e0f6a7b82'];
const MANUFACTURER_ID = '0190f0a3c6f97a3c9c2d5b1e0f6a7b83';

describe('data.notifyEntitiesChanged', () => {
  it('sends the changed entities to the Administration as a dataNotifyEntitiesChanged message', async () => {
    const receivedPayloads: unknown[] = [];
    const stopHandling = handle('dataNotifyEntitiesChanged', (payload) => {
      receivedPayloads.push(payload);
    });

    await notifyEntitiesChanged({
      changes: [
        { entity: 'product', ids: PRODUCT_IDS, operation: 'upsert' },
        { entity: 'product_manufacturer', ids: [MANUFACTURER_ID], operation: 'delete' },
      ],
    });
    stopHandling();

    expect(receivedPayloads).toEqual([{
      changes: [
        { entity: 'product', ids: PRODUCT_IDS, operation: 'upsert' },
        { entity: 'product_manufacturer', ids: [MANUFACTURER_ID], operation: 'delete' },
      ],
    }]);
  });

  it('allows only upsert and delete as the operation (checked by lint:types)', () => {
    const changes: EntityChange[] = [
      { entity: 'product', ids: PRODUCT_IDS, operation: 'upsert' },
      { entity: 'product', ids: PRODUCT_IDS, operation: 'delete' },
      // @ts-expect-error - created and updated entities are both reported as an upsert
      { entity: 'product', ids: PRODUCT_IDS, operation: 'update' },
    ];

    expect(changes.map(({ operation }) => operation)).toEqual(['upsert', 'delete', 'update']);
  });
});
