import type { KeyboardEvent } from "react";

export function submitMessageOnEnter(
  event: KeyboardEvent<HTMLTextAreaElement>,
): void {
  // IME confirmation must not send an unfinished message.
  if (
    event.key !== "Enter" ||
    event.shiftKey ||
    event.nativeEvent.isComposing ||
    event.nativeEvent.keyCode === 229
  ) {
    return;
  }

  event.preventDefault();
  if (!event.repeat) {
    event.currentTarget.form?.requestSubmit();
  }
}
