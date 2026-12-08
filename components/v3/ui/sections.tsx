"use client";

import { useId, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface Section {
  id: string;
  label: string;
  content: ReactNode;
}

// The thumb travels between two segments, so it moves on a spring.
const SLIDE = { type: "spring", bounce: 0.2, duration: 0.45 } as const;

/**
 * The views of one stage, one shown at a time. Each view is a whole page (it
 * brings its own `Page`), so only the selected one is mounted and fetching.
 */
export function Sections({
  label,
  sections,
}: {
  label: string;
  sections: Section[];
}) {
  const [current, setCurrent] = useState(sections[0].id);
  const thumb = useId();
  const reduceMotion = useReducedMotion();
  const active = sections.find((s) => s.id === current) ?? sections[0];

  return (
    <div className="flex h-full flex-col">
      <div
        role="group"
        aria-label={label}
        className="mx-4 mt-3 flex shrink-0 gap-0.5 self-start rounded-sm bg-rail p-0.5"
      >
        {sections.map((section) => {
          const on = section.id === active.id;
          return (
            <button
              key={section.id}
              type="button"
              aria-pressed={on}
              onClick={() => setCurrent(section.id)}
              className={`press ease-move relative h-7 rounded-sm px-3 text-xs ${
                on ? "font-medium text-ink" : "text-ink-2 hover:text-ink"
              }`}
            >
              {on && (
                <motion.span
                  layoutId={thumb}
                  transition={reduceMotion ? { duration: 0 } : SLIDE}
                  className="card absolute inset-0 rounded-sm bg-surface"
                />
              )}
              <span className="relative">{section.label}</span>
            </button>
          );
        })}
      </div>
      <div key={active.id} className="v3-enter min-h-0 flex-1">
        {active.content}
      </div>
    </div>
  );
}
