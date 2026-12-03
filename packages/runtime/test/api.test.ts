// The app API client: what a command sends.
import { describe, expect, it, vi } from "vitest";
import { Api, tokens } from "../src/api";

describe("command arguments", () => {
  it("a file a query gave goes back as its token, in lists and values too", () => {
    const f = { id: "f1", name: "a.png", media: "image/png", size: 7 };
    expect(tokens({ photo: f, photos: [f, "f2|image/png|1|b.png"], doc: { kind: "passport", photo: f }, note: "x" })).toEqual({
      photo: "f1|image/png|7|a.png",
      photos: ["f1|image/png|7|a.png", "f2|image/png|1|b.png"],
      doc: { kind: "passport", photo: "f1|image/png|7|a.png" },
      note: "x",
    });
    expect(tokens({ point: { lat: 1, lon: 2 } })).toEqual({ point: { lat: 1, lon: 2 } });
  });

  it("the client posts the tokens", async () => {
    const fetch = vi.fn().mockResolvedValue({ status: 200, text: async () => '{"status":"accepted"}' });
    vi.stubGlobal("fetch", fetch);
    try {
      await new Api("", null).command("Office", "Vehicles", 3, null, { photos: [{ id: "f1", name: "a.png", media: "image/png", size: 7 }] });
      expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ target: null, args: { photos: ["f1|image/png|7|a.png"] } });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
