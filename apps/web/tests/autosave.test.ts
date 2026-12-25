import test from "node:test";
import assert from "node:assert/strict";
import { defaultResumeConfig, emptyResumeData } from "@airesume/templates";
import { createEditorStore } from "../src/components/editor/store";

function editor() {
  return createEditorStore({
    resumeId: "test",
    updatedAt: "2025-01-01T00:00:00.000Z",
    doc: { title: "Original", templateId: "classic", data: emptyResumeData(), config: defaultResumeConfig() },
  });
}

test("export flush waits for an in-flight save and any newer edits", async t => {
  const store = editor();
  const writes: {templateId: string; title: string; baseUpdatedAt: string}[] = [];
  let finish!: (res: Response) => void;
  const first = new Promise<Response>(resolve => { finish = resolve; });
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    writes.push(JSON.parse(String(init.body)));
    if (writes.length === 1) return first;
    return Response.json({updatedAt: "2025-01-01T00:00:02.000Z"});
  });
  store.getState().setTemplate("modern");
  const saving = store.getState().flush();
  store.getState().setTitle("Latest");
  const exporting = store.getState().flush();
  assert.equal(writes.length, 1);
  finish(Response.json({updatedAt: "2025-01-01T00:00:01.000Z"}));
  await Promise.all([saving, exporting]);
  assert.equal(writes.length, 2);
  assert.equal(writes[0].templateId, "modern");
  assert.equal(writes[1].baseUpdatedAt, "2025-01-01T00:00:01.000Z");
  assert.equal(writes[1].title, "Latest");
  assert.equal(store.getState().saveState, "saved");
});

test("conflicting saves block export until resolution and preserve the server template", async t => {
  const store = editor();
  const server = { title: "Server", data: emptyResumeData(), config: defaultResumeConfig(), templateId: "modern" };
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({resume: server, updatedAt: "2025-01-02T00:00:00.000Z"}, {status: 409}));
  store.getState().setTitle("My edit");
  await store.getState().flush();
  await store.getState().flush();
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(store.getState().saveState, "conflict");
  store.getState().resolveConflict("theirs");
  assert.equal(store.getState().templateId, "modern");
  assert.equal(store.getState().saveState, "saved");
});
