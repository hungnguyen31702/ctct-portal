"use strict";
/**
 *
 * client
 *
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NetworkError = exports.createClient = void 0;
const utils_1 = require("./utils");
/** This file is the entry point for browsers, re-export common elements. */
__exportStar(require("./common"), exports);
/**
 * Creates a disposable GraphQL over HTTP client to transmit
 * GraphQL operation results.
 *
 * @category Client
 */
function createClient(options) {
    const { credentials = 'same-origin', referrer, referrerPolicy, shouldRetry = () => false, } = options;
    const fetchFn = (options.fetchFn || fetch);
    const AbortControllerImpl = (options.abortControllerImpl ||
        AbortController);
    // we dont use yet another AbortController here because of
    // node's max EventEmitters listeners being only 10
    const client = (() => {
        let disposed = false;
        const listeners = [];
        return {
            get disposed() {
                return disposed;
            },
            onDispose(cb) {
                if (disposed) {
                    // empty the call stack and then call the cb
                    setTimeout(() => cb(), 0);
                    return () => {
                        // noop
                    };
                }
                listeners.push(cb);
                return () => {
                    listeners.splice(listeners.indexOf(cb), 1);
                };
            },
            dispose() {
                if (disposed)
                    return;
                disposed = true;
                // we copy the listeners so that onDispose unlistens dont "pull the rug under our feet"
                for (const listener of [...listeners]) {
                    listener();
                }
            },
        };
    })();
    return {
        subscribe(request, sink) {
            if (client.disposed)
                throw new Error('Client has been disposed');
            const control = new AbortControllerImpl();
            const unlisten = client.onDispose(() => {
                unlisten();
                control.abort();
            });
            (async () => {
                let retryingErr = null, retries = 0;
                for (;;) {
                    if (retryingErr) {
                        const should = await shouldRetry(retryingErr, retries);
                        // requst might've been canceled while waiting for retry
                        if (control.signal.aborted)
                            return;
                        if (!should)
                            throw retryingErr;
                        retries++;
                    }
                    try {
                        const url = typeof options.url === 'function'
                            ? await options.url(request)
                            : options.url;
                        if (control.signal.aborted)
                            return;
                        const customHeaders = typeof options.headers === 'function'
                            ? await options.headers()
                            : options.headers;
                        if (control.signal.aborted)
                            return;
                        let res;
                        try {
                            const headers = Object.assign(Object.assign({}, customHeaders), { 'content-type': 'application/json; charset=utf-8' });
                            const hasAccept = Object.keys(headers).some((key) => key.toLowerCase() === 'accept');
                            if (!hasAccept) {
                                headers.accept =
                                    'application/graphql-response+json, application/json;q=0.9';
                            }
                            res = await fetchFn(url, {
                                signal: control.signal,
                                method: 'POST',
                                headers,
                                credentials,
                                referrer,
                                referrerPolicy,
                                body: JSON.stringify(request),
                            });
                        }
                        catch (err) {
                            throw new NetworkError(err);
                        }
                        const contentType = res.headers.get('content-type');
                        // Media types are case-insensitive (RFC 9110 §8.3.1)
                        const normalized = contentType === null || contentType === void 0 ? void 0 : contentType.toLowerCase();
                        // Only this media type identifies a GraphQL result regardless of status.
                        if (!res.ok &&
                            (normalized === null || normalized === void 0 ? void 0 : normalized.split(';', 1)[0].trim()) !==
                                'application/graphql-response+json') {
                            throw new NetworkError(res);
                        }
                        if (!res.body)
                            throw new Error('Missing response body');
                        if (!normalized)
                            throw new Error('Missing response content-type');
                        if (!normalized.includes('application/graphql-response+json') &&
                            !normalized.includes('application/json')) {
                            throw new Error(`Unsupported response content-type ${contentType}`);
                        }
                        const result = await res.json();
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        sink.next(result);
                        return control.abort();
                    }
                    catch (err) {
                        if (control.signal.aborted)
                            return;
                        // all non-network errors are worth reporting immediately
                        if (!(err instanceof NetworkError))
                            throw err;
                        // try again
                        retryingErr = err;
                    }
                }
            })()
                .then(() => sink.complete())
                .catch((err) => sink.error(err));
            return () => control.abort();
        },
        dispose() {
            client.dispose();
        },
    };
}
exports.createClient = createClient;
/**
 * A network error caused by the client or an unexpected response from the server.
 *
 * To avoid bundling DOM typings (because the client can run in Node env too),
 * you should supply the `Response` generic depending on your Fetch implementation.
 *
 * @category Client
 */
class NetworkError extends Error {
    constructor(msgOrErrOrResponse) {
        let message, response;
        if (isResponseLike(msgOrErrOrResponse)) {
            response = msgOrErrOrResponse;
            message =
                'Server responded with ' +
                    msgOrErrOrResponse.status +
                    ': ' +
                    msgOrErrOrResponse.statusText;
        }
        else if (msgOrErrOrResponse instanceof Error)
            message = msgOrErrOrResponse.message;
        else
            message = String(msgOrErrOrResponse);
        super(message);
        this.name = this.constructor.name;
        this.response = response;
    }
}
exports.NetworkError = NetworkError;
function isResponseLike(val) {
    return ((0, utils_1.isObject)(val) &&
        typeof val['ok'] === 'boolean' &&
        typeof val['status'] === 'number' &&
        typeof val['statusText'] === 'string');
}
