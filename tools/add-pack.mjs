#!/usr/bin/env node
// Új kártyacsomag titkosítása és hozzáadása az apphoz.
// Használat:  node tools/add-pack.mjs <titkosítatlan-csomag.json>
// A titkosítatlan fájlt SOHA ne tedd a repóba (tartsd a repón kívül, vagy a private/ mappában).
// Csak a nyilvános kulcsot használja (data/key.json), jelszó nem kell hozzá.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { webcrypto as crypto } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2];
if (!src) {
  console.error("Használat: node tools/add-pack.mjs <csomag.json>");
  process.exit(1);
}

const plain = JSON.parse(await readFile(src, "utf8"));
if (!Array.isArray(plain.cards) || !plain.cards.length) {
  console.error("Hiba: a csomagban nincs „cards” tömb, vagy üres.");
  process.exit(1);
}
for (const c of plain.cards) {
  if (!c.es) { console.error("Hiba: van kártya „es” mező nélkül:", JSON.stringify(c)); process.exit(1); }
}

let keyFile;
try {
  keyFile = JSON.parse(await readFile(path.join(root, "data/key.json"), "utf8"));
} catch {
  console.error("Hiba: nincs data/key.json. Előbb Ákosnak be kell állítania a jelszót az appban, és el kell küldenie a kulcsblokkot.");
  process.exit(1);
}

const b64 = b => Buffer.from(b).toString("base64");
const pub = await crypto.subtle.importKey("spki", Buffer.from(keyFile.publicKey, "base64"), { name: "RSA-OAEP", hash: "SHA-256" }, false, ["encrypt"]);
const aes = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
const raw = await crypto.subtle.exportKey("raw", aes);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aes, new TextEncoder().encode(JSON.stringify(plain)));
const wrapped = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, pub, raw);

const idxPath = path.join(root, "data/index.json");
let idx = { v: 1, packs: [] };
try { idx = JSON.parse(await readFile(idxPath, "utf8")); } catch {}
const name = `packs/${String(idx.packs.length + 1).padStart(3, "0")}.json`;

await mkdir(path.join(root, "data/packs"), { recursive: true });
await writeFile(path.join(root, "data", name), JSON.stringify({ v: 1, alg: "RSA-OAEP-SHA256 + AES-256-GCM", key: b64(wrapped), iv: b64(iv), ct: b64(ct) }) + "\n");
idx.packs.push(name);
idx.updated = new Date().toISOString().slice(0, 10);
await writeFile(idxPath, JSON.stringify(idx, null, 2) + "\n");

const errs = plain.cards.reduce((n, c) => n + (c.errors?.length || 0), 0);
console.log(`Kész: data/${name} (${plain.cards.length} kártya, ${errs} hibabejegyzés). Commitold és töltsd fel a data/ mappát.`);
