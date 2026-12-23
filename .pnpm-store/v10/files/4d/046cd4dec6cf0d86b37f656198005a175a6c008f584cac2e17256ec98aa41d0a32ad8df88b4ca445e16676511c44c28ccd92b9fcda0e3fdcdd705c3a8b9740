"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const wcwidth_1 = __importDefault(require("./wcwidth"));
const mk_wcswidth = (pwcs) => {
    let width = 0;
    // by code point, not UTF-16 unit, like wchar_t in the original C
    for (let i = 0; i < pwcs.length; i++) {
        const code = pwcs.codePointAt(i);
        // skip the second half of a surrogate pair; for...of is slower
        if (code > 0xffff)
            i++;
        const w = (0, wcwidth_1.default)(code);
        if (w < 0) {
            return -1;
        }
        width += w;
    }
    return width;
};
exports.default = mk_wcswidth;
