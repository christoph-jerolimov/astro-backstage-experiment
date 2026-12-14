import type { ConfigApi } from '@backstage/frontend-plugin-api';

/** The methods of the config API that the page can call with a key. */
export const methods = [
  'getString',
  'getOptionalString',
  'getNumber',
  'getOptionalNumber',
  'getBoolean',
  'getStringArray',
  'getOptional',
  'has',
  'keys',
] as const;

export type Method = (typeof methods)[number];

export interface ReadResult {
  /** What the method returned, as JSON. A missing value is `undefined`. */
  value?: string;
  /** The message of the error that the method threw. */
  error?: string;
}

/**
 * Calls one method of the config API. The methods without `Optional` throw for a missing key,
 * all methods throw for a value of another type.
 */
export function readConfig(configApi: ConfigApi, method: Method, key: string): ReadResult {
  try {
    // `keys` lists the keys of an object: the config below a key is a config again.
    const value = method === 'keys' ? configApi.getConfig(key).keys() : configApi[method](key);
    return { value: value === undefined ? 'undefined' : JSON.stringify(value) };
  } catch (error) {
    return { error: String(error) };
  }
}
