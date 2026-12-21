import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const dir = new URL("../sources/peppercarrot/", import.meta.url);
const fixture = JSON.parse(readFileSync(new URL("fixtures/episodes.json", dir)));
const load = (response) => {
  const context = { fetchv2: async () => response };
  vm.createContext(context);
  vm.runInContext(readFileSync(new URL("index.js", dir), "utf8"), context);
  return context.SynthetiqModule;
};
const m = load({ ok: true, json: async () => fixture });
assert.equal((await m.searchResults("", 0)).length, 3);
assert.equal((await m.searchResults("naruto", 0)).length, 0);
assert.equal((await m.searchResults("", 2)).length, 0);
const chapters = await m.extractChapters("peppercarrot:en");
assert.deepEqual(Array.from(chapters, (c) => c.number), [1, 2]);
assert.equal((await m.extractChapters("peppercarrot:ja")).length, 1);
const pages = await m.extractImages(chapters[0].id);
assert.equal(pages.length, 4);
assert.equal(pages[0].url, "https://peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P00.jpg");
await assert.rejects(m.extractImages("peppercarrot:ja:ep02_Rainbow-potions"));
await assert.rejects(load({ ok: false, status: 503 }).searchResults("", 0));
await assert.rejects(load({ ok: true, json: async () => ({}) }).searchResults("", 0));
console.log("Fixture tests passed.");
