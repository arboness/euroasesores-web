"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";

import { detailId, ServiceCard, ServiceDetail } from "@/components/service-card";
import { arrangeServices } from "@/lib/service-grid";
import {
  audiences,
  services,
  servicesFor,
  type Audience,
  type Service,
  type ServiceSlug,
} from "@/lib/services";

import styles from "./service-explorer.module.css";

function describeSelection(audience: Audience): string {
  const names = servicesFor(audience).map(({ name }) => name);
  return `${names.length} servicios destacados para ${audience.plural}: ${names.join(", ")}.`;
}

// Reserves the space of the result, so that the cards do not move when it is filled.
const longestSelection = audiences
  .map(describeSelection)
  .reduce((longest, text) => (text.length > longest.length ? text : longest));

// The number of columns depends on the width of the grid, so CSS decides it.
function useColumnCount(gridRef: RefObject<HTMLElement | null>): number {
  const [columns, setColumns] = useState(1);

  useEffect(() => {
    const grid = gridRef.current;
    if (grid === null) return;
    const observer = new ResizeObserver(() => {
      setColumns(getComputedStyle(grid).gridTemplateColumns.split(" ").length);
    });
    observer.observe(grid);
    return () => observer.disconnect();
  }, [gridRef]);

  return columns;
}

// Selector of the kind of client and the cards of the services it highlights.
export function ServiceExplorer() {
  const [selected, setSelected] = useState<Audience | null>(null);
  const [openSlugs, setOpenSlugs] = useState<ReadonlySet<ServiceSlug>>(new Set());
  const gridRef = useRef<HTMLUListElement>(null);
  const columns = useColumnCount(gridRef);

  function toggle(service: Service): void {
    const nextSlugs = new Set(openSlugs);
    const isOpening = !nextSlugs.delete(service.slug);
    if (isOpening) nextSlugs.add(service.slug);
    flushSync(() => setOpenSlugs(nextSlugs));

    const detail = document.getElementById(detailId(service));
    // On wide screens the detail opens below the row, which may be the end of the screen.
    if (!isOpening || detail === null || detail.offsetHeight > window.innerHeight * 0.75) return;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    detail.scrollIntoView({ block: "nearest", behavior: isReduced ? "auto" : "smooth" });
  }

  return (
    <>
      <div className={styles.selector} role="group" aria-labelledby="audience">
        <h3 id="audience">¿Qué necesitas?</h3>
        <div className={styles.options}>
          {audiences.map((audience) => {
            const isSelected = audience.id === selected?.id;
            return (
              <button
                key={audience.id}
                type="button"
                className={styles.option}
                aria-pressed={isSelected}
                onClick={() => setSelected(isSelected ? null : audience)}
              >
                {audience.label}
                <svg className={styles.clear} viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2 2l8 8M10 2l-8 8" />
                </svg>
              </button>
            );
          })}
        </div>
        <p role="status" className={styles.result} data-longest={longestSelection}>
          {selected !== null && <span>{describeSelection(selected)}</span>}
        </p>
      </div>

      {/* Explicit role: Safari drops it from lists without markers. */}
      <ul ref={gridRef} role="list" className={styles.cards}>
        {arrangeServices(services, openSlugs, columns).map(({ kind, service }) =>
          kind === "detail" ? (
            <ServiceDetail key={detailId(service)} service={service} />
          ) : (
            <ServiceCard
              key={service.slug}
              service={service}
              isHighlighted={selected?.services.includes(service.slug)}
              isOpen={openSlugs.has(service.slug)}
              onToggle={() => toggle(service)}
            />
          ),
        )}
      </ul>
    </>
  );
}
