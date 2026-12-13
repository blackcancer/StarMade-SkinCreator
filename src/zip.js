// Adapt Node's ZIP primitives to the browser. The decoder verifies size and CRC.
import { deflateSync, inflateSync as raw, unzlibSync } from "fflate";
export function crc32(bytes) {
  let value = -1;
  for (const byte of bytes) {
    value ^= byte;
    for (let i = 0; i < 8; i++)
      value = (value >>> 1) ^ (0xedb88320 & -(value & 1));
  }
  return ~value >>> 0;
}
export function deflateRawSync(bytes, options) {
  return Buffer.from(deflateSync(bytes, { level: options.level }));
}
export function inflateRawSync(bytes, options) {
  // One extra byte makes a too-long stream observable to the size check.
  return Buffer.from(
    raw(bytes, { out: new Uint8Array(options.maxOutputLength + 1) }),
  );
}
export default {
  endianness: (word = new Uint8Array(new Uint16Array([1]).buffer)) =>
    word[0] ? "LE" : "BE",
};
export function inflateSync(bytes, options) {
  return Buffer.from(
    unzlibSync(bytes, { out: new Uint8Array(options.maxOutputLength + 1) }),
  );
}
