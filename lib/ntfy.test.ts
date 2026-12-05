import { describe, expect, it } from "vitest";
import { buildHeaders, headerSafe, telSafe } from "./ntfy";

describe("ntfy headers", () => {
  it("builds a loud alert with a call-user action only when a phone is given", () => {
    const withPhone = buildHeaders({ userLabel: "Mom", userPhone: "+91 98765-43210", test: false });
    expect(withPhone.Priority).toBe("5");
    expect(withPhone.Title).toBe("SCAM ALERT: Mom may be on a scam call");
    expect(withPhone.Actions).toBe("view, Call 1930, tel:1930; view, Call Mom, tel:+919876543210");
    expect(buildHeaders({ userLabel: "Mom", userPhone: "", test: false }).Actions).toBe("view, Call 1930, tel:1930");
  });

  it("strips characters that are unsafe in headers", () => {
    expect(headerSafe("Mom\r\nX-Evil: 1; ok")).toBe("MomX-Evil: 1  ok");
    expect(headerSafe("माँ")).toBe("");
    expect(telSafe("tel:1930; evil")).toBe("1930");
  });

  it("uses a calm priority for the test alarm", () => {
    expect(buildHeaders({ userLabel: "", userPhone: "", test: true }).Priority).toBe("3");
  });
});
