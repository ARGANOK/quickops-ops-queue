
import { describe, expect, it } from "vitest";

import {
  CreateRequestSchema,
} from "../../lib/validations/request";

describe("CreateRequestSchema", () => {
  it("accepts a valid request", () => {
    const result = CreateRequestSchema.safeParse({
      title: "Fix API timeout",
      priority: 1,
      skill: "api",
      effortPoints: 3,
    });

    expect(result.success).toBe(true);
  });

  it("rejects a title shorter than 3 characters", () => {
    const result = CreateRequestSchema.safeParse({
      title: "AB",
      priority: 1,
      skill: "api",
      effortPoints: 1,
    });

    expect(result.success).toBe(false);
  });

  it("rejects a title longer than 120 characters", () => {
    const result = CreateRequestSchema.safeParse({
      title: "A".repeat(121),
      priority: 1,
      skill: "api",
      effortPoints: 1,
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid priority", () => {
    const result = CreateRequestSchema.safeParse({
      title: "Fix API timeout",
      priority: 4,
      skill: "api",
      effortPoints: 1,
    });

    expect(result.success).toBe(false);
  });

  it("rejects an unsupported skill", () => {
    const result = CreateRequestSchema.safeParse({
      title: "Fix API timeout",
      priority: 1,
      skill: "mobile",
      effortPoints: 1,
    });

    expect(result.success).toBe(false);
  });

  it("rejects effort points outside the allowed range", () => {
    const result = CreateRequestSchema.safeParse({
      title: "Fix API timeout",
      priority: 1,
      skill: "api",
      effortPoints: 6,
    });

    expect(result.success).toBe(false);
  });

  it("rejects non-integer effort points", () => {
    const result = CreateRequestSchema.safeParse({
      title: "Fix API timeout",
      priority: 1,
      skill: "api",
      effortPoints: 1.5,
    });

    expect(result.success).toBe(false);
  });

  it("rejects unexpected additional fields", () => {
    const result = CreateRequestSchema.safeParse({
      title: "Fix API timeout",
      priority: 1,
      skill: "api",
      effortPoints: 1,
      assignedAgentId: "A1",
    });

    expect(result.success).toBe(false);
  });
});
