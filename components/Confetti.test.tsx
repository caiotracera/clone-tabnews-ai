// @vitest-environment jsdom
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import Confetti from "./Confetti";

function stubMatchMedia(reducedMotion: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reducedMotion : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe("Confetti", () => {
  beforeAll(() => {
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(
      new Proxy(
        {},
        {
          get: () => () => {},
          set: () => true,
        },
      ),
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  });

  afterEach(() => {
    cleanup();
  });

  it("não anima quando o usuário pede movimento reduzido", () => {
    stubMatchMedia(true);

    const { container } = render(<Confetti />);

    expect(container.querySelector("canvas")).toBeNull();
  });

  it("anima quando não há preferência por movimento reduzido", async () => {
    stubMatchMedia(false);

    const { container } = render(<Confetti />);

    await waitFor(() =>
      expect(container.querySelector("canvas")).not.toBeNull(),
    );
  });
});
