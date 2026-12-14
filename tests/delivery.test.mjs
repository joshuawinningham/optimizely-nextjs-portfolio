import test from "node:test";
import assert from "node:assert/strict";
import snapshot from "../content/projects.json" with { type: "json" };
import { deliver, sourceFrom, query } from "../lib/delivery.ts";
import { catalog } from "../lib/model.ts";

test("query maps every visible field and preserves the published sort order", async () => {
  const { items, projects } = await deliver("snapshot", snapshot);
  assert.deepEqual(projects, snapshot);
  assert.equal(items[0].stack, snapshot[0].stack.join(", "));
  assert.deepEqual(
    Object.keys(items[0]).sort(),
    Object.keys(snapshot[0]).sort(),
  );
});
test("only approved content fields reach the frontend", () => {
  const input = { ...snapshot[0], internalId: 1, path: "example" };
  assert.deepEqual(catalog.parse([input]), [snapshot[0]]);
  for (const fields of [
    { projectUrl: "javascript:void(0)" },
    { slug: "../../secret" },
    { image: "/images/../config" },
    { title: "" },
    { summary: "  " },
  ]) {
    assert.throws(() => catalog.parse([{ ...input, ...fields }]));
  }
  assert.throws(() => catalog.parse([input, input]));
});
test("live local CMS reads stay on the development machine", async (t) => {
  assert.equal(sourceFrom({}), "snapshot");
  assert.equal(
    sourceFrom({ CONTENT_SOURCE: "local", NODE_ENV: "development" }),
    "local",
  );
  for (const env of [
    { NODE_ENV: "production" },
    { NODE_ENV: "development", VERCEL: "1" },
  ]) {
    assert.throws(() => sourceFrom({ ...env, CONTENT_SOURCE: "local" }));
  }
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url, "http://127.0.0.1:5086/api/projects");
    assert.equal(opts.cache, "no-store");
    return Response.json(snapshot);
  });
  assert.deepEqual((await deliver("local", [])).projects, snapshot);
});
test("Graph mode uses the expected operation, a server header and validated response", async (t) => {
  const { items } = await deliver("snapshot", snapshot);
  const key = "test-placeholder";
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://cg.optimizely.com/content/v2");
    assert.equal(options.headers.Authorization, "epi-single " + key);
    assert.equal(options.redirect, "error");
    assert.deepEqual(JSON.parse(options.body), { query });
    return Response.json({ data: { PortfolioProject: { items } } });
  });
  assert.deepEqual((await deliver("graph", [], key)).projects, snapshot);
});
test("missing key, partial GraphQL data and failed requests never silently use old data", async (t) => {
  await assert.rejects(() => deliver("graph", snapshot), /Missing/);
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ errors: [{}], data: { PortfolioProject: { items: [] } } }),
  );
  await assert.rejects(
    () => deliver("graph", snapshot, "placeholder"),
    /GraphQL delivery failed/,
  );
  mock.mock.mockImplementation(async () => new Response(null, { status: 403 }));
  await assert.rejects(() => deliver("graph", snapshot, "placeholder"), /403/);
});
