"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readBody = void 0;
const utils_1 = require("../utils");
function readBody(req, maxBodySize = utils_1.defaultMaxBodySize, parsedBody) {
    // body parsers enforce their own limits
    if (parsedBody !== undefined)
        return parsedBody;
    if (Number(req.headers['content-length']) > maxBodySize) {
        req.resume();
        throw new utils_1.PayloadTooLarge();
    }
    return new Promise((resolve, reject) => {
        let body = '';
        let size = 0;
        req.setEncoding('utf-8');
        req.on('data', onData);
        req.once('end', onEnd);
        req.once('error', reject);
        function onData(chunk) {
            size += Buffer.byteLength(chunk);
            if (size > maxBodySize) {
                req.off('data', onData);
                req.off('end', onEnd);
                req.resume();
                reject(new utils_1.PayloadTooLarge());
                return;
            }
            body += chunk;
        }
        function onEnd() {
            resolve(body);
        }
    });
}
exports.readBody = readBody;
