"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Lightbox state shared by the Gallery and case studies: which image is open, and the thumbnail that gets focus back
 * on close; `initial` opens an image straight away (a deep link). `thumbnail(i)` finds the element to focus (it may only exist after a re-render, e.g. after "load more").
 */
export function useLightbox(thumbnail: (index: number) => HTMLElement | null | undefined, initial: number | null = null) {
  const [index, setIndex] = useState<number | null>(initial);
  const last = useRef<number | null>(initial);

  const open = useCallback((i: number) => {
    last.current = i;
    setIndex(i);
  }, []);
  const navigate = useCallback((i: number) => {
    last.current = i;
    setIndex(i);
  }, []);
  const close = useCallback(() => {
    setIndex(null);
    const i = last.current;
    // After the dialog has closed and the page re-rendered.
    requestAnimationFrame(() => {
      if (i !== null) thumbnail(i)?.focus();
    });
  }, [thumbnail]);

  return { index, open, navigate, close };
}
