import { createHandler, createSender, processDataRegistration, send, subscribe as createSubscriber } from '../channel';
import MissingPrivilegesError from '../_internals/privileges/missing-privileges-error';
import Criteria from './Criteria';
import Entity from '../_internals/data/Entity';
import EntityCollection from '../_internals/data/EntityCollection';
import repository from './repository';

export type { RepositoryRequestOptions } from './repository';

// Internal function to create a filterable subscriber
function createFilteredSubscriber(type: 'datasetSubscribe' | 'datasetUpdate') {
  return (
    id: string,
    callback: (data: {id: string, data: unknown}) => void | Promise<unknown>,
    options?: {
      selectors?: string[],
    }
  ): unknown => {
    if (type === 'datasetSubscribe') {
      // Send message to admin that this window wants to subscribe to a dataset
      void send('datasetSubscribeRegistration', {
        id,
        selectors: options?.selectors,
      });
    }

    const wrapper = (data: {id: string, data: unknown, selectors?: string[]}): void => {
      if (data?.id !== id) {
        return;
      }

      if (data.selectors && data.selectors.length > 0) {
        // Compare if the selectors match independent of the order
        if (options?.selectors?.sort().join(',') !== data.selectors.sort().join(',')) {
          return;
        }
      }

      // Check if data.data is an error and log it
      if (data?.data instanceof MissingPrivilegesError) {
        console.error(data.data);
      }

      const returnValue = callback(data);

      if (returnValue) {
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        returnValue.catch(() => {});
      }
    };

    return createSubscriber(type, wrapper as (data: unknown) => void | Promise<unknown>);
  };
}

/**
 * Methods used by extension developers to get and update data
 */
export const subscribe = createFilteredSubscriber('datasetSubscribe');
export const get = createSender('datasetGet');
export const update = createSender('datasetUpdate');

/**
 * Tells the Administration which entities the extension changed, so that its views can refresh them.
 * The Administration ignores entities the sending app holds no privilege on.
 * Administrations without a handler reject the call after the send timeout: check the Shopware version first.
 */
export const notifyEntitiesChanged = createSender('dataNotifyEntitiesChanged');

/**
 * Internal methods used by the administration
 */
export const register = processDataRegistration;
export const updateSubscriber = createFilteredSubscriber('datasetUpdate');
export const handleGet = createHandler('datasetGet');

// Register sends message to all registered
export type datasetRegistration = {
  responseType: {
    id: string,
    data: unknown,
  },

  id: string,

  data: unknown,
}

export type datasetSubscribe = {
  responseType: unknown,

  id: string,

  data: unknown,

  selectors?: string[],
}

/**
 * Will be used for giving the admin the information that 
 * a window wants to subscribe to a dataset
 */
export type datasetSubscribeRegistration = {
  responseType: unknown,

  id: string,

  selectors?: string[],
}

export type datasetUpdate = {
  responseType: unknown,

  id: string,

  data: unknown,
}

export type datasetGet = {
  responseType: unknown,

  id: string,

  data?: unknown,

  selectors?: string[],
}

/**
 * `upsert` for created or updated records, `delete` for deleted ones.
 */
export type EntityChangeOperation = 'upsert' | 'delete';

/**
 * The changed records of one entity, as reported with `notifyEntitiesChanged`.
 */
export type EntityChange = {
  /**
   * The DAL entity name, e.g. `product` or `product_manufacturer`.
   *
   * A plain `string` on purpose: any DAL entity name is accepted, including custom and app entities.
   * The Administration validates the name against its entity definitions and drops unknown ones.
   */
  entity: string,

  /**
   * The IDs of all changed records of this entity.
   */
  ids: string[],

  operation: EntityChangeOperation,
}

export type dataNotifyEntitiesChanged = {
  responseType: void,

  changes: EntityChange[],
}

const Classes: {
  Criteria: typeof Criteria,
  Entity: typeof Entity,
  EntityCollection: typeof EntityCollection,
} = {
  Criteria,
  Entity: Entity,
  EntityCollection,
};

export {
  repository,
  Classes,
};
