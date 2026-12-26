"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Logo } from "@/components/logo";
import { navigation, offices, phoneHref } from "@/lib/site";

import styles from "./site-header.module.css";

function subscribeToScroll(onScroll: () => void): () => void {
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}

// Segment of the home section that crosses the middle of the screen. The sections name
// the page of the menu they belong to with `data-nav-section`.
function useVisibleSection(isHome: boolean): string | undefined {
  const [section, setSection] = useState<string>();

  useEffect(() => {
    if (!isHome || !("IntersectionObserver" in window)) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) visible.add(target);
          else visible.delete(target);
        }
        setSection([...visible][0]?.getAttribute("data-nav-section") ?? undefined);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const element of document.querySelectorAll("[data-nav-section]")) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [isHome]);

  return isHome ? section : undefined;
}

export function SiteHeader() {
  // Folder names, unlike usePathname, do not change with the rewrites to Spanish URLs.
  const segments = useSelectedLayoutSegments();
  const visibleSection = useVisibleSection(segments.length === 0);
  const isCompact = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 16,
    () => false,
  );
  const menuRef = useRef<HTMLDialogElement>(null);

  function current(segment: string): "page" | "true" | undefined {
    if (segments[0] !== segment) return undefined;
    return segments.length === 1 ? "page" : "true";
  }

  function closeMenu(): void {
    menuRef.current?.close();
  }

  return (
    <header className={styles.header} data-compact={isCompact}>
      <div className={styles.surface}>
        <div className={`container ${styles.bar}`}>
          <Link href="/" className={styles.home}><Logo className={styles.logo} /></Link>
          <nav aria-label="Principal" className={styles.navigation}>
            <ul>
              {navigation.map(({ href, label, segment }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current(segment)}
                    data-visible={segment === visibleSection}
                    className={segment === "contact" ? `button ${styles.contact}` : styles.link}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            className={styles.toggle}
            aria-haspopup="dialog"
            onClick={() => menuRef.current?.showModal()}
          >
            Menú
          </button>
        </div>
      </div>

      {/* The native modal dialog traps the focus and closes with Escape. */}
      <dialog ref={menuRef} className={styles.menu} aria-label="Menú">
        <div className={`container ${styles.bar}`}>
          <Link href="/" className={styles.home} onClick={closeMenu}>
            <Logo className={styles.logo} />
          </Link>
          <button type="button" className={styles.toggle} onClick={closeMenu}>Cerrar</button>
        </div>
        <nav aria-label="Principal" className="container">
          <ul className={styles.menuLinks}>
            {navigation.map(({ href, label, segment }) => (
              <li key={href}>
                <Link href={href} aria-current={current(segment)} onClick={closeMenu}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className={`container ${styles.menuPhones}`}>
          {offices.map((office) => (
            <li key={office.id}>
              {office.name} <a href={phoneHref(office.phone)}>{office.phone}</a>
            </li>
          ))}
        </ul>
      </dialog>
    </header>
  );
}
