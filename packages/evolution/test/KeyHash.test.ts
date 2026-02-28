import { Equal, FastCheck } from "effect"
import { describe, expect, it } from "vitest"

import * as Bytes from "../src/Bytes.js"
import * as KeyHash from "../src/KeyHash.js"
import * as PrivateKey from "../src/PrivateKey.js"
import * as VKey from "../src/VKey.js"

const SAMPLE_HASH_HEX = "9493315cd92eb5d8c4304e67b7e16ae36d61d34502694657811a2c8e"
const SAMPLE_HASH_BYTES = new Uint8Array([
  0x94, 0x93, 0x31, 0x5c, 0xd9, 0x2e, 0xb5, 0xd8, 0xc4, 0x30, 0x4e, 0x67, 0xb7, 0xe1, 0x6a, 0xe3, 0x6d, 0x61, 0xd3,
  0x45, 0x02, 0x69, 0x46, 0x57, 0x81, 0x1a, 0x2c, 0x8e
])

describe("KeyHash", () => {
  describe("fromHex / toHex roundtrip", () => {
    it("decodes from hex and re-encodes to the same hex", () => {
      const kh = KeyHash.fromHex(SAMPLE_HASH_HEX)
      expect(KeyHash.toHex(kh)).toBe(SAMPLE_HASH_HEX)
    })

    it("throws on wrong-length hex", () => {
      expect(() => KeyHash.fromHex("deadbeef")).toThrow()
    })
  })

  describe("fromBytes / toBytes roundtrip", () => {
    it("decodes from bytes and re-encodes to identical bytes", () => {
      const kh = KeyHash.fromBytes(SAMPLE_HASH_BYTES)
      expect(KeyHash.toBytes(kh)).toStrictEqual(SAMPLE_HASH_BYTES)
    })

    it("hash field is 28 bytes", () => {
      const kh = KeyHash.fromBytes(SAMPLE_HASH_BYTES)
      expect(kh.hash.length).toBe(28)
    })
  })

  describe("fromPrivateKey", () => {
    it("produces a KeyHash with 28-byte hash from a normal private key", () => {
      const privKey = PrivateKey.fromBytes(PrivateKey.generate())
      const kh = KeyHash.fromPrivateKey(privKey)
      expect(kh).toBeInstanceOf(KeyHash.KeyHash)
      expect(kh.hash.length).toBe(28)
    })

    it("produces a KeyHash with 28-byte hash from an extended private key", () => {
      const privKey = PrivateKey.fromBytes(PrivateKey.generateExtended())
      const kh = KeyHash.fromPrivateKey(privKey)
      expect(kh).toBeInstanceOf(KeyHash.KeyHash)
      expect(kh.hash.length).toBe(28)
    })
  })

  describe("fromVKey", () => {
    it("produces the same hash as fromPrivateKey for the same key", () => {
      const privKey = PrivateKey.fromBytes(PrivateKey.generate())
      const vkey = VKey.fromPrivateKey(privKey)
      const fromPk = KeyHash.fromPrivateKey(privKey)
      const fromVk = KeyHash.fromVKey(vkey)
      expect(Bytes.equals(fromPk.hash, fromVk.hash)).toBe(true)
    })
  })

  describe("equality", () => {
    it("two KeyHashes from the same hex are equal", () => {
      const kh1 = KeyHash.fromHex(SAMPLE_HASH_HEX)
      const kh2 = KeyHash.fromHex(SAMPLE_HASH_HEX)
      expect(Equal.equals(kh1, kh2)).toBe(true)
    })

    it("two KeyHashes from different bytes are not equal", () => {
      const kh1 = KeyHash.fromBytes(SAMPLE_HASH_BYTES)
      const other = new Uint8Array(28).fill(0xff)
      const kh2 = KeyHash.fromBytes(other)
      expect(Equal.equals(kh1, kh2)).toBe(false)
    })
  })

  describe("arbitrary / property-based", () => {
    it("property: fromBytes(toBytes(kh)) equals original", () => {
      FastCheck.assert(
        FastCheck.property(KeyHash.arbitrary, (kh) => {
          const bytes = KeyHash.toBytes(kh)
          const kh2 = KeyHash.fromBytes(bytes)
          expect(Equal.equals(kh, kh2)).toBe(true)
        })
      )
    })

    it("property: all generated KeyHashes have 28-byte hash", () => {
      FastCheck.assert(
        FastCheck.property(KeyHash.arbitrary, (kh) => {
          expect(kh.hash.length).toBe(28)
        })
      )
    })
  })
})
