import test from "node:test";
import assert from "node:assert/strict";
import worker, { canonicalUrl } from "../src/worker.js";

const ctx = "https://mk4e.com";

test("redirects www to apex over https and keeps path and query", () => {
  assert.equal(
    canonicalUrl(new URL("https://www.mk4e.com/about?lang=zh")),
    `${ctx}/about?lang=zh`,
  );
});

test("upgrades plain http to https", () => {
  assert.equal(canonicalUrl(new URL("http://mk4e.com/")), `${ctx}/`);
  assert.equal(canonicalUrl(new URL("http://mk4e.com/foo?x=1")), `${ctx}/foo?x=1`);
  assert.equal(canonicalUrl(new URL("http://www.mk4e.com/foo")), `${ctx}/foo`);
});

test("leaves canonical https requests alone", () => {
  assert.equal(canonicalUrl(new URL(`${ctx}/`)), null);
  assert.equal(canonicalUrl(new URL("https://mk4e.lkebin.workers.dev/")), null);
});

test("handler returns 301 for non-canonical requests and serves assets otherwise", async () => {
  const env = {
    ASSETS: {
      fetch: async () => new Response("ok", { status: 200 }),
    },
  };

  const redirected = await worker.fetch(
    new Request("https://www.mk4e.com/docs?x=1"),
    env,
  );
  assert.equal(redirected.status, 301);
  assert.equal(redirected.headers.get("location"), `${ctx}/docs?x=1`);

  const upgraded = await worker.fetch(new Request("http://mk4e.com/"), env);
  assert.equal(upgraded.status, 301);
  assert.equal(upgraded.headers.get("location"), `${ctx}/`);

  const served = await worker.fetch(new Request(`${ctx}/`), env);
  assert.equal(served.status, 200);
  assert.equal(await served.text(), "ok");
});
