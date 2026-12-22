"use strict";
(() => {
  const BASE = "https://REPLACE.example"; // only a source you have the right to use

  async function getJSON(url) {
    const res = await globalThis.fetchv2(url, { Accept: "application/json" }, "GET", null,
      { responseClass: "json", followRedirects: true });
    if (!res || res.ok === false) throw new Error(`Request failed (HTTP ${(res && res.status) || "error"}).`);
    return res.json();
  }

  // Each item: { id, href, url, title, image, description, author, genres, status }
  async function searchResults(query, page) {
    // TODO: return an ARRAY of series; page is 0-based; return [] when no more pages.
    return [];
  }

  async function extractDetails(id) {
    // TODO: return one series object.
    throw new Error("Not implemented");
  }

  // Each chapter: { id, href, url, title, number, language }
  async function extractChapters(id) {
    // TODO
    return [];
  }

  // Return [{ url }, ...] in reading order.
  async function extractImages(id) {
    // TODO
    return [];
  }

  async function discoveryHome() {
    return { sections: [{ id: "popular", title: "Popular", items: await searchResults("", 0) }] };
  }
  async function discoveryFeed(feed, page) { return searchResults("", page); }

  const handlers = { searchResults, extractDetails, extractChapters, extractImages, discoveryHome, discoveryFeed };
  globalThis.SynthetiqModule = handlers;
  Object.assign(globalThis, handlers);
})();
