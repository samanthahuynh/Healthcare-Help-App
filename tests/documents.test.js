import { describe, expect, it } from "vitest";
import { MAX_BYTES, checkFile, formatSize, kindLabel } from "../src/lib/documents.js";

const f = (type, size) => ({ type, size, name: "x" });

describe("My documents file checks", () => {
  it("accepts PDFs and photos under the limit", () => {
    expect(checkFile(f("application/pdf", 1000))).toBeNull();
    expect(checkFile(f("image/jpeg", 2_000_000))).toBeNull();
  });
  it("refuses other types, empty files and files over the limit", () => {
    expect(checkFile(f("application/msword", 1000))).toBe("type");
    expect(checkFile(f("image/png", 0))).toBe("empty");
    expect(checkFile(f("application/pdf", MAX_BYTES + 1))).toBe("size");
    expect(checkFile(null)).toBe("none");
  });
  it("labels kinds and sizes in both languages", () => {
    expect(kindLabel("discharge", "en")).toBe("Discharge papers");
    expect(kindLabel("discharge", "es")).toBe("Papeles de alta");
    expect(kindLabel("unknown", "en")).toBe("Other");
    expect(formatSize(1536 * 1024, "en")).toBe("1.5 MB");
    expect(formatSize(1536 * 1024, "es")).toBe("1,5 MB");
  });
});
