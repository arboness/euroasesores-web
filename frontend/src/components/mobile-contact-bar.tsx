"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { useEffect, useState } from "react";

import { headOffice, phoneHref } from "@/lib/site";

import styles from "./mobile-contact-bar.module.css";

// True while the form is on the part of the screen that the header and the bar leave free.
function useIsFormVisible(isContactPage: boolean): boolean {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isContactPage || !("IntersectionObserver" in window)) return;
    const form = document.querySelector("[data-contact-form] form");
    if (form === null) return;
    const observer = new IntersectionObserver(
      (entries) => setIsVisible(entries.at(-1)?.isIntersecting === true),
      { rootMargin: "-72px 0px" },
    );
    observer.observe(form);
    return () => observer.disconnect();
  }, [isContactPage]);

  return isContactPage && isVisible;
}

// Contact always at hand on small screens. The open menu covers it, as a modal dialog.
export function MobileContactBar() {
  const isContactPage = useSelectedLayoutSegments()[0] === "contact";
  const isFormVisible = useIsFormVisible(isContactPage);

  return (
    <nav aria-label="Contacto rápido" className={styles.bar} data-hidden={isFormVisible}>
      {isContactPage ? (
        <a href="#contact-form" className="button">Enviar una consulta</a>
      ) : (
        <Link href="/contacto" className="button">Enviar una consulta</Link>
      )}
      <a href={phoneHref(headOffice.phone)} className={styles.call}>
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3h4l2 5-2.5 1.8a12 12 0 0 0 5.7 5.7L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />
        </svg>
        Llamar
        <span className="visually-hidden"> a la oficina de {headOffice.name}</span>
      </a>
    </nav>
  );
}
