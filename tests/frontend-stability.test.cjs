const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadScript(path, extra = {}) {
    const context = vm.createContext({
        console, AbortController, setTimeout, clearTimeout,
        window: { Telegram: { WebApp: { initData: "test-init-data" } } },
        localStorage: { getItem: () => "[]", setItem: () => {} },
        ...extra,
    });
    vm.runInContext(fs.readFileSync(path, "utf8"), context, { filename: path });
    return context;
}

test("apiRequest attaches Telegram auth and returns parsed JSON", async () => {
    let request;
    const context = loadScript("js/api.js", {
        fetch: async (url, options) => {
            request = { url, options };
            return { ok: true, status: 200, json: async () => ({ ok: true }) };
        },
    });
    const result = await context.apiRequest("/listings");
    assert.deepEqual(JSON.parse(JSON.stringify(result)), { ok: true });
    assert.equal(request.options.headers["X-Telegram-Init-Data"], "test-init-data");
    assert.ok(request.options.signal);
});

test("apiRequest rejects malformed JSON and reports server errors", async () => {
    const badJson = loadScript("js/api.js", {
        fetch: async () => ({ ok: true, status: 200, json: async () => { throw new Error("bad json"); } }),
    });
    await assert.rejects(() => badJson.apiRequest("/listings"), /некорректный ответ/);

    const serverError = loadScript("js/api.js", {
        fetch: async () => ({ ok: false, status: 503, json: async () => ({ error: "Сервис временно недоступен" }) }),
    });
    await assert.rejects(() => serverError.apiRequest("/orders"), /Сервис временно недоступен/);
});

test("API request timeout is reported as a readable error", async () => {
    const context = loadScript("js/api.js", {
        fetch: (_url, { signal }) => new Promise((resolve, reject) => {
            signal.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
        }),
    });
    await assert.rejects(() => context.apiRequest("/listings", { timeoutMs: 5 }), /Сервер долго не отвечает/);
});

test("generated artwork uses unique SVG gradient IDs per listing", () => {
    const context = loadScript("js/catalog.js");
    const first = context.generateListingArtwork({ id: 101, category: "stars", title: "First" });
    const second = context.generateListingArtwork({ id: 102, category: "stars", title: "Second" });
    assert.match(first, /id="kuro-bg-stars-101"/);
    assert.match(second, /id="kuro-bg-stars-102"/);
    assert.doesNotMatch(first, /url\(#kuro-bg-stars\)/);
});

test("recent listing storage safely ignores invalid data and storage failures", () => {
    const context = loadScript("js/catalog.js", {
        localStorage: { getItem: () => "{broken", setItem: () => { throw new Error("storage blocked"); } },
    });
    assert.deepEqual(Array.from(context.getRecentListingIds()), []);
    assert.doesNotThrow(() => context.addViewedListing(12));
    assert.doesNotThrow(() => context.addViewedListing("invalid"));
});
