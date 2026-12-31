import test from "node:test";
import assert from "node:assert/strict";
import worker, { canonicalUrl } from "../src/worker.js";

const ctx = "https://mk4e.com";

test("redirects www to apex and keeps path and query", () => {
  assert.equal(
    canonicalUrl(new URL("https://www.mk4e.com/about?lang=zh")),
    `${ctx}/about?lang=zh`,
  );
  assert.equal(canonicalUrl(new URL("http://www.mk4e.com/")), `${ctx}/`);
});

test("leaves apex and workers.dev hosts alone", () => {
  assert.equal(canonicalUrl(new URL(`${ctx}/`)), null);
  assert.equal(canonicalUrl(new URL("https://mk4e.lkebin.workers.dev/")), null);
});

test("handler returns 301 for www and serves assets otherwise", async () => {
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

  const served = await worker.fetch(new Request(`${ctx}/`), env);
  assert.equal(served.status, 200);
  assert.equal(await served.text(), "ok");
});
