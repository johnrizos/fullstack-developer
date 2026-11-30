"use client";

import { useEffect } from "react";

/** Ανοίγει το lab που δείχνει το #lab-XX του URL και πηγαίνει εκεί. */
export function OpenFromHash() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (!(el instanceof HTMLDetailsElement)) return;
      el.open = true;
      el.scrollIntoView({ block: "start" });
      el.classList.add("flash");
      window.setTimeout(() => el.classList.remove("flash"), 1600);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
