import { expect, test } from "vitest";
import * as z from "zod/v4";

test("basic string array unique validation", () => {
  const schema = z.array(z.string()).unique();

  const result1 = schema.safeParse(["a", "b", "c"]);
  expect(result1.success).toEqual(true);

  const result2 = schema.safeParse(["a", "b", "a"]);
  expect(result2.success).toEqual(false);
});

test("basic number array unique validation", () => {
  const schema = z.array(z.number()).unique();

  const result1 = schema.safeParse([1, 2, 3]);
  expect(result1.success).toEqual(true);

  const result2 = schema.safeParse([1, 2, 1]);
  expect(result2.success).toEqual(false);
});

test("object array with by key extractor", () => {
  const schema = z.array(z.object({ id: z.number(), name: z.string() })).unique({ by: (item) => item.id });

  const result1 = schema.safeParse([
    { id: 1, name: "a" },
    { id: 2, name: "b" },
  ]);
  expect(result1.success).toEqual(true);

  const result2 = schema.safeParse([
    { id: 1, name: "a" },
    { id: 1, name: "b" },
  ]);
  expect(result2.success).toEqual(false);
});

test("custom error message", () => {
  const schema = z.array(z.string()).unique({ message: "不允许重复" });

  const result = schema.safeParse(["a", "b", "a"]);
  expect(result.success).toEqual(false);
  if (!result.success) {
    expect(result.error.issues[0]?.message).toEqual("不允许重复");
  }
});

test("error contains duplicates field", () => {
  const schema = z.array(z.string()).unique();

  const result = schema.safeParse(["a", "b", "a", "c", "b"]);
  expect(result.success).toEqual(false);
  if (!result.success) {
    const issue = result.error.issues[0];
    expect(issue).toHaveProperty("params");
    expect((issue as any).params).toHaveProperty("duplicates");
    expect((issue as any).params.duplicates).toEqual(expect.arrayContaining(["a", "b"]));
  }
});

test("error contains duplicates field with by key extractor", () => {
  const schema = z.array(z.object({ id: z.number(), name: z.string() })).unique({ by: (item) => item.id });

  const result = schema.safeParse([
    { id: 1, name: "a" },
    { id: 2, name: "b" },
    { id: 1, name: "c" },
    { id: 3, name: "d" },
    { id: 2, name: "e" },
  ]);
  expect(result.success).toEqual(false);
  if (!result.success) {
    const issue = result.error.issues[0];
    expect((issue as any).params.duplicates).toEqual(expect.arrayContaining([1, 2]));
  }
});

test("chaining with min()", () => {
  const schema = z.array(z.string()).min(2).unique();

  const result1 = schema.safeParse(["a", "b"]);
  expect(result1.success).toEqual(true);

  const result2 = schema.safeParse(["a"]);
  expect(result2.success).toEqual(false);

  const result3 = schema.safeParse(["a", "a"]);
  expect(result3.success).toEqual(false);
});

test("chaining with max()", () => {
  const schema = z.array(z.string()).max(3).unique();

  const result1 = schema.safeParse(["a", "b"]);
  expect(result1.success).toEqual(true);

  const result2 = schema.safeParse(["a", "b", "c", "d"]);
  expect(result2.success).toEqual(false);
});

test("chaining with nonempty()", () => {
  const schema = z.array(z.string()).nonempty().unique();

  const result1 = schema.safeParse(["a", "b"]);
  expect(result1.success).toEqual(true);

  const result2 = schema.safeParse([]);
  expect(result2.success).toEqual(false);
});

test("chaining with min(), max(), and nonempty()", () => {
  const schema = z.array(z.string()).min(2).max(4).nonempty().unique();

  const result1 = schema.safeParse(["a", "b", "c"]);
  expect(result1.success).toEqual(true);

  const result2 = schema.safeParse(["a"]);
  expect(result2.success).toEqual(false);

  const result3 = schema.safeParse(["a", "b", "c", "d", "e"]);
  expect(result3.success).toEqual(false);

  const result4 = schema.safeParse(["a", "a", "b"]);
  expect(result4.success).toEqual(false);
});

test("empty array passes unique validation", () => {
  const schema = z.array(z.string()).unique();

  const result = schema.safeParse([]);
  expect(result.success).toEqual(true);
});

test("single element array passes unique validation", () => {
  const schema = z.array(z.string()).unique();

  const result = schema.safeParse(["a"]);
  expect(result.success).toEqual(true);
});

test("multiple duplicates are all reported", () => {
  const schema = z.array(z.number()).unique();

  const result = schema.safeParse([1, 2, 3, 2, 1, 4, 5, 4]);
  expect(result.success).toEqual(false);
  if (!result.success) {
    const issue = result.error.issues[0];
    expect((issue as any).params.duplicates).toEqual(expect.arrayContaining([1, 2, 4]));
    expect((issue as any).params.duplicates).toHaveLength(3);
  }
});
