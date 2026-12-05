import { describe, expect, it } from "vitest";
import { buildReport } from "./report";

describe("buildReport", () => {
  it("collects identity, demand, tactics and quotes", () => {
    const text = buildReport(
      [
        { clock: "11:42", level: "warning", tactics: ["authority_impersonation"], quote: "I am Inspector Sharma.", claimedIdentity: "Inspector Sharma", demand: null },
        { clock: "11:43", level: "scam", tactics: ["money_transfer_request"], quote: "Send the money now.", claimedIdentity: null, demand: "Rs 2,40,000" },
      ],
      { platform: "Screen share", date: "05 Dec 2026" },
    );
    expect(text).toContain("Inspector Sharma");
    expect(text).toContain("Rs 2,40,000");
    expect(text).toContain("Asks you to send money");
    expect(text).toContain('11:43  "Send the money now."');
    expect(text).toContain("1930");
  });

  it("states when nothing was recorded", () => {
    const text = buildReport([], { platform: "x", date: "d" });
    expect(text).toContain("Claimed identity: Not stated");
    expect(text).toContain("None recorded");
  });
});
