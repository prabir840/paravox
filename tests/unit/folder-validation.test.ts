import { describe, expect, it } from "vitest";
import { createFolderSchema, folderIdSchema, updateFolderSchema } from "@/lib/folders/validation";

describe("folder validation", () => {
  it("trims names and turns a blank description into null", () => {
    expect(createFolderSchema.parse({ name: "  Archive  ", description: "   " })).toEqual({
      name: "Archive",
      description: null,
    });
  });

  it("rejects blank or overlong names and unrecognized ownership fields", () => {
    expect(createFolderSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(createFolderSchema.safeParse({ name: "A".repeat(256) }).success).toBe(false);
    expect(createFolderSchema.safeParse({ name: "Archive", owner_id: "forged" }).success).toBe(false);
  });

  it("allows clearing descriptions and rejects empty updates or invalid ids", () => {
    expect(updateFolderSchema.parse({ description: "" })).toEqual({ description: null });
    expect(updateFolderSchema.safeParse({}).success).toBe(false);
    expect(folderIdSchema.safeParse("not-a-uuid").success).toBe(false);
  });
});
