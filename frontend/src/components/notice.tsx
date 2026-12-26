import type { ReactNode } from "react";

type NoticeProps = Readonly<{ title: string; text: string; children: ReactNode }>;

// Full-page message shared by the "not found" and error pages. Its styles are in
// globals.css: Next.js sends the "not found" page with every route, and the browser would
// preload a CSS module that the other pages do not use.
export function Notice({ title, text, children }: NoticeProps) {
  return (
    <div className="container notice">
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      <div className="actions">{children}</div>
    </div>
  );
}
