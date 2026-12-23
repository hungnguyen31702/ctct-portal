/**
 *
 * utils
 *
 */
import type { ExecutionResult } from 'graphql';
export declare const defaultMaxBodySize: number;
export interface BodyOptions {
    /**
     * The maximum request body size in bytes. Larger bodies receive a
     * 413 Payload Too Large response. Defaults to 1 MiB (1048576 bytes).
     */
    maxBodySize?: number;
}
/** @private */
export declare class PayloadTooLarge extends Error {
    readonly response: readonly [null, {
        readonly status: 413;
        readonly statusText: "Payload Too Large";
    }];
}
/** @private */
export declare function extendedTypeof(val: unknown): 'string' | 'number' | 'bigint' | 'boolean' | 'symbol' | 'undefined' | 'object' | 'function' | 'array' | 'null';
/** @private */
export declare function isObject(val: unknown): val is Record<PropertyKey, any>;
/** @private */
export declare function isExecutionResult(val: unknown): val is ExecutionResult;
/** @private */
export declare function isAsyncIterable<T = unknown>(val: unknown): val is AsyncIterable<T>;
