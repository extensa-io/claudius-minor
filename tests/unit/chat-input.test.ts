import type { KeyboardEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { submitMessageOnEnter } from "@/lib/chat-input";

function keyboardEvent(
  options: {
    key?: string;
    shiftKey?: boolean;
    repeat?: boolean;
    isComposing?: boolean;
    keyCode?: number;
  } = {},
) {
  const submit = vi.fn();
  const preventDefault = vi.fn();
  const event = {
    key: options.key ?? "Enter",
    shiftKey: options.shiftKey ?? false,
    repeat: options.repeat ?? false,
    nativeEvent: {
      isComposing: options.isComposing ?? false,
      keyCode: options.keyCode ?? 0,
    },
    currentTarget: { form: { requestSubmit: submit } },
    preventDefault,
  } as unknown as KeyboardEvent<HTMLTextAreaElement>;
  return { event, submit, preventDefault };
}

describe("chat input keyboard controls", () => {
  it("submits Enter through the form's existing validation and busy guards", () => {
    const { event, submit, preventDefault } = keyboardEvent();
    submitMessageOnEnter(event);
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(submit).toHaveBeenCalledOnce();
  });

  it.each([
    { name: "Shift+Enter", options: { shiftKey: true } },
    { name: "an IME composition", options: { isComposing: true } },
    { name: "an IME confirmation code", options: { keyCode: 229 } },
    { name: "a non-Enter key", options: { key: "a" } },
  ])("leaves $name untouched", ({ options }) => {
    const { event, submit, preventDefault } = keyboardEvent(options);
    submitMessageOnEnter(event);
    expect(preventDefault).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
  });

  it("does not submit repeated Enter presses or insert newlines", () => {
    const { event, submit, preventDefault } = keyboardEvent({ repeat: true });
    submitMessageOnEnter(event);
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(submit).not.toHaveBeenCalled();
  });

  it("handles an input without a form", () => {
    const { event, submit } = keyboardEvent();
    Object.defineProperty(event.currentTarget, "form", { value: null });
    expect(() => submitMessageOnEnter(event)).not.toThrow();
    expect(submit).not.toHaveBeenCalled();
  });
});
