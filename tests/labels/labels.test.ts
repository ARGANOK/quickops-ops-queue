import { describe, expect, it } from "vitest";
import {
  getPriorityLabel,
  getUnassignedReasonLabel,
} from "../../lib/labels";

describe("getPriorityLabel", () => {
  it("returns High for priority 1", () => {
    expect(getPriorityLabel(1)).toBe("High");
  });

  it("returns Medium for priority 2", () => {
    expect(getPriorityLabel(2)).toBe("Medium");
  });

  it("returns Low for priority 3", () => {
    expect(getPriorityLabel(3)).toBe("Low");
  });

  it("returns Unknown for an unsupported priority", () => {
    expect(getPriorityLabel(4)).toBe("Unknown");
  });
});

describe("getUnassignedReasonLabel", () => {
  it("returns No matching skill for no_matching_skill", () => {
    expect(getUnassignedReasonLabel("no_matching_skill")).toBe("No matching skill");
  });

  it("returns Insufficient capacity for no_capacity", () => {
    expect(getUnassignedReasonLabel("no_capacity")).toBe("Insufficient capacity");
  });

  it("returns an empty string for null", () => {
    expect(getUnassignedReasonLabel(null)).toBe("");
  });

  it("returns an empty string for an empty value", () => {
    expect(getUnassignedReasonLabel("")).toBe("");
  });

  it("returns the original value for an unknown reason", () => {
    expect(getUnassignedReasonLabel("unknown_reason")).toBe("unknown_reason");
  });
});
