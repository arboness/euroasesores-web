import { milestones } from "@/lib/site";

import styles from "./timeline.module.css";

export function Timeline() {
  return (
    <ol className={styles.timeline}>
      {milestones.map(({ year, text }) => (
        <li key={year}>
          <span className={styles.year}>{year}</span>
          <p className="muted">{text}</p>
        </li>
      ))}
    </ol>
  );
}
