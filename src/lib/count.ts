// Counts how far visitors get, with Vercel Web Analytics: no cookies, no names.
// Only the name of the step is counted, never a word the visitor wrote.
declare global {
  interface Window {
    va?: (...event: unknown[]) => void;
    vaq?: unknown[][];
  }
}

export function count(step: "opened" | "need" | "today" | "when" | "name" | "business" | "finished" | "whatsapp" | "email") {
  window.va ??= (...event) => void (window.vaq ??= []).push(event);
  window.va("pageview", { route: `/chat/${step}`, path: `/chat/${step}` });
}
