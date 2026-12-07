import { useEffect, useRef } from "react";
import type { BuildingId } from "../game/types";

interface Hotkeys {
  print: () => void;
  buy: (id: BuildingId) => void;

  buildings: BuildingId[];
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

const hasModifier = (e: KeyboardEvent) => e.ctrlKey || e.metaKey || e.altKey;

export function useHotkeys(keys: Hotkeys) {
  const latest = useRef(keys);
  useEffect(() => {
    latest.current = keys;
  });

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (hasModifier(e) || isTyping(e.target)) return;

      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) latest.current.print();
        return;
      }

      const digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (!digit) return;

      const id = latest.current.buildings[Number(digit[1]) - 1];
      if (!id) return;
      e.preventDefault();
      if (!e.repeat) latest.current.buy(id);
    };

    const onUp = (e: KeyboardEvent) => {
      if (e.code === "Space" && !hasModifier(e) && !isTyping(e.target)) {
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);
}
