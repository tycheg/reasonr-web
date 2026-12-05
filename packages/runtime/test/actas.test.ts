// Acting as a user: the tab's user from #as=…, the header on every request
// and the WebSocket's subprotocol.
import { afterEach, describe, expect, it, vi } from "vitest";
import { Api, actAsHeader } from "../src/api";
import { actAsURL, loadActAs, recentActAs, saveActAs, takeActAs } from "../src/session";

const admin = { authorization: "Test role=admin", label: "admin" };

describe("acting as a user", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
    localStorage.clear();
    history.replaceState(null, "", "/");
  });

  it("the address opens an app acting as the user, once", () => {
    history.replaceState(null, "", actAsURL("", "Rider", "r1", "Sophia Reed"));
    takeActAs("Rider");
    expect(loadActAs("Rider")).toEqual({ id: "r1", label: "Sophia Reed" });
    expect(location.hash).toBe("");
    expect(loadActAs("Office")).toBeNull();
    expect(recentActAs("Rider")).toEqual([{ id: "r1", label: "Sophia Reed" }]);
  });

  it("the recent users are newest first, without repeats", () => {
    saveActAs("Rider", { id: "r1", label: "Sophia" });
    saveActAs("Rider", { id: "r2", label: "Liam" });
    saveActAs("Rider", { id: "r1", label: "Sophia" });
    expect(recentActAs("Rider").map((a) => a.id)).toEqual(["r1", "r2"]);
  });

  it("every request names the user: a bare id, then Type:id once the manifest names the type", async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, text: async () => "{}" });
    vi.stubGlobal("fetch", fetch);
    await new Api("", admin, "en", { id: "r1", label: "Sophia" }).manifest("Rider");
    expect(fetch.mock.calls[0][1].headers[actAsHeader]).toBe("r1");
    expect(fetch.mock.calls[0][1].headers["Authorization"]).toBe("Test role=admin");
    await new Api("", admin, "en", { id: "r1", label: "Sophia", actor: "Auth.User" }).command("Rider", "RiderCards", 3, null, {});
    expect(fetch.mock.calls[1][1].headers[actAsHeader]).toBe("Auth.User:r1");
    await new Api("", admin, "en", null).manifest("Office");
    expect(fetch.mock.calls[2][1].headers[actAsHeader]).toBeUndefined();
  });

  it("the WebSocket names the user in a subprotocol, once the type is known", () => {
    const made: string[][] = [];
    class FakeSocket {
      onmessage: unknown;
      constructor(_url: URL, protocols: string[]) {
        made.push(protocols);
      }
      close() {}
    }
    vi.stubGlobal("WebSocket", FakeSocket);
    new Api("", admin, "en", { id: "r1", label: "Sophia" }).subscribe(() => {});
    expect(made).toEqual([]);
    new Api("", admin, "en", { id: "r1", label: "Sophia", actor: "Auth.User" }).subscribe(() => {});
    expect(made[0][2]).toBe("actas." + btoa("Auth.User:r1").replace(/=+$/, ""));
  });
});
