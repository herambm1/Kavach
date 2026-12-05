import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkDetectif, checkEnv, checkGemini, checkNtfy } from "./health";

const reply = (status: number, body: unknown = {}): typeof fetch => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
const saved = { ...process.env };

beforeEach(() => {
  process.env.GEMINI_API_KEY = "x";
  process.env.DETECTIF_API_KEY = "y";
});
afterEach(() => {
  process.env = { ...saved };
});

describe("health checks", () => {
  it("reports missing keys by name, never values", () => {
    const r = checkEnv({ GEMINI_API_KEY: "secret-value" });
    expect(r.status).toBe("fail");
    expect(r.detail).toContain("DETECTIF_API_KEY");
    expect(JSON.stringify(r)).not.toContain("secret-value");
  });

  it("warns when only optional variables are missing", () => {
    expect(checkEnv({ GEMINI_API_KEY: "a", DETECTIF_API_KEY: "b" }).status).toBe("warn");
  });

  it("maps Gemini outcomes", async () => {
    expect((await checkGemini(reply(200))).status).toBe("pass");
    expect((await checkGemini(reply(404))).detail).toContain("GEMINI_MODEL");
    expect((await checkGemini(reply(429))).detail).toBe("Quota exceeded");
  });

  it("maps Detectif outcomes", async () => {
    expect((await checkDetectif(reply(200, { available: 500 }))).status).toBe("pass");
    expect((await checkDetectif(reply(200, { available: 5 }))).status).toBe("warn");
    expect((await checkDetectif(reply(200, { available: 0 }))).status).toBe("fail");
    expect((await checkDetectif(reply(401))).status).toBe("fail");
    expect((await checkDetectif(reply(403))).status).toBe("warn");
  });

  it("fails cleanly when the network is down", async () => {
    const down = (async () => {
      throw new Error("offline");
    }) as typeof fetch;
    expect((await checkNtfy(down)).status).toBe("fail");
  });
});
