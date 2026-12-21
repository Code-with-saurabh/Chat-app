import structuredData from "./structured-data.json";

export function injectStructuredData() {
  if (typeof document === "undefined") return;

  // Build already inlines JSON-LD — do not add a second copy.
  const existing = document.head.querySelector('script[type="application/ld+json"]');
  if (existing) return;

  const script = document.createElement("script");
  script.id = "chat-karo-ld";
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(structuredData);
  document.head.appendChild(script);
}

export default injectStructuredData;
