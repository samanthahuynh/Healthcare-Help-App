import { describe, expect, it } from "vitest";
import { emptyState, initialsFor, stripSampleData } from "../src/data/store.js";

describe("first-run state", () => {
  it("starts with no name and no sample patient data", () => {
    const s = emptyState();
    expect(s.profile).toBeNull();
    expect(s.prefs.started).toBe(false);
    expect(s.questions).toEqual([]);
    expect(s.history).toEqual([]);
    expect(s.appointment.reason).toBe("");
  });

  it("removes the old fictional sample patient but keeps what the person added", () => {
    const old = {
      ...emptyState(),
      profile: { displayName: "Maya R.", initials: "MR", demo: true },
      appointment: { ...emptyState().appointment, reason: "Numbness (demo)", date: "2026-12-20" },
      questions: [
        { id: "demo-q1", text: "sample" },
        { id: "abc", text: "My own question" },
      ],
      history: [{ id: "demo-h1", name: "sample" }],
    };
    const s = stripSampleData(old);
    expect(s.profile).toBeNull();
    expect(s.appointment.reason).toBe("");
    expect(s.questions.map((q) => q.text)).toEqual(["My own question"]);
    expect(s.history).toEqual([]);
  });

  it("leaves real profiles alone and makes initials", () => {
    const s = { ...emptyState(), profile: { displayName: "Rosa", initials: "R" } };
    expect(stripSampleData(s)).toBe(s);
    expect(initialsFor("rosa maria lopez")).toBe("RM");
  });
});

describe("specialty rename", () => {
  it("moves saved Orthopedics / Hand appointments to Orthopedics", async () => {
    const { migrateSpecialty, emptyState } = await import("../src/data/store.js");
    const st = emptyState();
    st.appointment.specialty = "Orthopedics / Hand";
    expect(migrateSpecialty(st).appointment.specialty).toBe("Orthopedics");
    const other = emptyState();
    expect(migrateSpecialty(other)).toBe(other);
  });
});
