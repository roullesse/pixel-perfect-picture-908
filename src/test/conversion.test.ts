import { afterEach, describe, expect, it, vi } from "vitest";
import { configureMeasurement, measure } from "@/lib/funnel";
import { orderTotal } from "@/lib/checkout";
import { Route } from "@/routes/auth";

afterEach(() => {
  configureMeasurement(false);
  vi.unstubAllEnvs();
});

describe("Free access", () => {
  const validate = (input: Record<string, unknown>) => {
    const fn = Route.options.validateSearch;
    if (typeof fn !== "function") throw new Error("Missing auth validator");
    return fn(input);
  };
  it("keeps login as the default", () => {
    expect(validate({})).toMatchObject({ signup: false });
    expect(validate({ signup: "false" })).toMatchObject({ signup: false });
  });
  it("preserves the map destination on registration", () => {
    expect(validate({ signup: true, redirect: "/carte" })).toEqual({
      signup: true,
      redirect: "/carte",
    });
    expect(validate({ signup: "true" })).toMatchObject({ signup: true });
  });
});

describe("Server order totals", () => {
  it.each([undefined, null, "", " ", "12 EUR", NaN, -1, Infinity, false])("blocks %s", (value) => {
    expect(orderTotal(value)).toBeNull();
  });
  it("preserves discounted totals", () => {
    expect(orderTotal("5.50")).toBe(5.5);
    expect(orderTotal(0)).toBe(0);
  });
});

describe("Optional measurement", () => {
  it("requires activation and consent, drops events after withdrawal", () => {
    const send = vi.fn();
    vi.stubEnv("VITE_FUNNEL_ENABLED", "false");
    configureMeasurement(true, send);
    measure("login");
    vi.stubEnv("VITE_FUNNEL_ENABLED", "true");
    configureMeasurement(false, send);
    measure("login");
    configureMeasurement(true, send);
    measure("view_item");
    measure("purchase" as never);
    configureMeasurement(false);
    measure("map_view");
    expect(send.mock.calls).toEqual([["view_item"]]);
  });
  it("isolates adapter errors", () => {
    vi.stubEnv("VITE_FUNNEL_ENABLED", "true");
    configureMeasurement(true, () => {
      throw new Error("offline");
    });
    expect(() => measure("begin_checkout")).not.toThrow();
  });
});
