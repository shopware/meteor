import { createSender, createSubscriber } from '../channel';

export const redirect = createSender('windowRedirect');
export const routerPush = createSender('windowRouterPush');
export const reload = createSender('windowReload', {});
export const getId = createSender('windowGetId');
export const getPath = createSender('windowRouterGetPath');
export const subscribeRouteChange = createSubscriber('windowRouteChange');

/**
 * Redirect to another URL
 */
export type windowRedirect = {
  responseType: void,
  /**
   * The URL for the redirection
   */
  url: string,
  /**
   * If this is activated then the link will be opened in a new tab
   */
  newTab?: boolean,
}

/**
 * Push to an existing route
 */
export type windowRouterPush = {
  responseType: void,
  name?: string,
  path?: string,
  params?: Record<string, string>,
  replace?: boolean,
}

/**
 * Reload the current window
 */
export type windowReload = {
  responseType: void,
}

/**
 * Get a unique identifier for the current window
 */
export type windowGetId = {
  responseType: string,
}

/** 
 * Get the current router full path
 */
export type windowRouterGetPath = {
  responseType: string,
}

/**
 * Published by the Administration after every navigation to another path
 */
export type windowRouteChange = {
  responseType: {
    /**
     * The path of the new route, without query and hash
     */
    path: string,
  },
}
