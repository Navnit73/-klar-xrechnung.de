import { describe, expect, it } from "vitest";
import { canonicalRedirect } from "../../proxy";

const go = (u: string) => canonicalRedirect(new URL(u));

describe("canonicalRedirect", () => {
  it("sends apex and http to https://www with path and query kept", () => {
    expect(go("http://klar-rechnung.de/")).toBe("https://www.klar-rechnung.de/");
    expect(go("https://klar-rechnung.de/impressum?a=1")).toBe("https://www.klar-rechnung.de/impressum?a=1");
    expect(go("http://www.klar-rechnung.de/tools")).toBe("https://www.klar-rechnung.de/tools");
    expect(go("http://KLAR-RECHNUNG.DE/x")).toBe("https://www.klar-rechnung.de/x");
  });

  it("leaves the canonical origin and foreign hosts alone", () => {
    expect(go("https://www.klar-rechnung.de/tools")).toBeNull();
    expect(go("http://localhost:3000/")).toBeNull();
    expect(go("https://klar-xrechnung-de.example.workers.dev/")).toBeNull();
  });
});
