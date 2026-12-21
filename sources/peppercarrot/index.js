"use strict";
(() => {
  const BASE = "https://peppercarrot.com/0_sources";
  const LANGUAGES = { en: "English", ja: "日本語", fr: "Français", cn: "中文" };
  const CREDIT = "Pepper&Carrot by David Revoy, licensed CC BY 4.0. Translator credits: https://www.peppercarrot.com";

  async function fetchIndex() {
    const res = await globalThis.fetchv2(`${BASE}/episodes.json`, { Accept: "application/json" }, "GET", null,
      { responseClass: "json", followRedirects: true });
    if (!res || res.ok === false) throw new Error(`Pepper&Carrot request failed (HTTP ${(res && res.status) || "error"}).`);
    // The Player bridge may deliver JSON only through json().
    let data;
    try { data = await res.json(); } catch (error) { data = null; }
    if (!data) data = JSON.parse((await res.text()) || "null");
    const list = Array.isArray(data) ? data : Object.values(data || {});
    const episodes = list
      .filter((e) => e && /^ep\d+_[A-Za-z0-9_-]+$/.test(e.name) && Number.isInteger(e.total_pages) && Array.isArray(e.translated_languages))
      .sort((a, b) => number(a.name) - number(b.name));
    if (!episodes.length) throw new Error("Pepper&Carrot episode index has an unexpected format.");
    return episodes;
  }

  const number = (name) => Number(/^ep(\d+)/.exec(name)[1]);
  const pad = (n) => String(n).padStart(2, "0");
  const image = (name, lang, page) =>
    `${BASE}/${name}/low-res/${lang}_Pepper-and-Carrot_by-David-Revoy_E${pad(number(name))}${page === null ? "" : "P" + pad(page)}.jpg`;

  function language(id) {
    const match = /^peppercarrot:([a-z]+)$/.exec(String(id));
    if (!match || !LANGUAGES[match[1]]) throw new Error("Unknown Pepper&Carrot series.");
    return match[1];
  }

  function series(lang) {
    const id = `peppercarrot:${lang}`;
    return {
      id, href: id, url: id,
      title: `Pepper&Carrot (${LANGUAGES[lang]})`,
      image: image("ep01_Potion-of-Flight", lang, null),
      description: CREDIT,
      author: "David Revoy",
      genres: ["Fantasy", "Comedy"],
      status: "Ongoing",
    };
  }

  async function available() {
    const episodes = await fetchIndex();
    return Object.keys(LANGUAGES).filter((l) => episodes.some((e) => e.translated_languages.includes(l)));
  }

  async function searchResults(query, page) {
    if (Number(page) > 1) return [];
    const text = String(query || "").toLowerCase().replace(/[^a-z]/g, "");
    if (text && !"pepperandcarrot peppercarrot david revoy".includes(text)) return [];
    return (await available()).map(series);
  }

  async function extractDetails(id) { return series(language(id)); }

  async function extractChapters(id) {
    const lang = language(id);
    return (await fetchIndex()).filter((e) => e.translated_languages.includes(lang)).map((e) => {
      const chapter = `peppercarrot:${lang}:${e.name}`;
      return {
        id: chapter, href: chapter, url: chapter,
        title: e.name.replace(/^ep\d+_/, "").replace(/-/g, " "),
        number: number(e.name), language: lang,
      };
    });
  }

  async function extractImages(id) {
    const [, lang, name] = String(id).split(":");
    language(`peppercarrot:${lang}`);
    const episode = (await fetchIndex()).find((e) => e.name === name && e.translated_languages.includes(lang));
    if (!episode) throw new Error("Pepper&Carrot episode not found.");
    return Array.from({ length: episode.total_pages + 1 }, (_, page) => ({ url: image(name, lang, page) }));
  }

  async function discoveryHome() {
    return { sections: [{ id: "popular", title: "Pepper&Carrot", items: await searchResults("", 0) }] };
  }
  async function discoveryFeed(feed, page) { return searchResults("", page); }

  const handlers = { searchResults, extractDetails, extractChapters, extractImages, discoveryHome, discoveryFeed };
  globalThis.SynthetiqModule = handlers;
  Object.assign(globalThis, handlers);
})();
