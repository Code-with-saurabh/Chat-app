import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  KEYWORDS,
  SITE_NAME,
  SITE_URL,
} from "../seo/config.js";

function setMetaContent(selector, content) {
  let el = document.head.querySelector(selector);

  if (!el) {
    el = document.createElement("meta");
    const name = selector.match(/^meta\[name="([^"]+)"\]$/);
    const prop = selector.match(/^meta\[property="([^"]+)"\]$/);
    if (name) el.setAttribute("name", name[1]);
    else if (prop) el.setAttribute("property", prop[1]);
    else return;
    document.head.appendChild(el);
  }

  el.setAttribute("content", content);
}

function setCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

export function applySeo({ title, description, path } = {}) {
  const fullTitle =
    title && (title.includes("Chat Karo") || title.includes("Saurabh"))
      ? title
      : title
        ? `${title} | ${SITE_NAME}`
        : DEFAULT_TITLE;

  const desc = description || DEFAULT_DESCRIPTION;
  const canonicalUrl = `${SITE_URL}${path && path !== "/" ? path : "/"}`;

  document.title = fullTitle;

  setMetaContent('meta[name="description"]', desc);
  setMetaContent('meta[name="keywords"]', KEYWORDS);
  setMetaContent('meta[property="og:title"]', fullTitle);
  setMetaContent('meta[property="og:description"]', desc);
  setMetaContent('meta[property="og:url"]', canonicalUrl);
  setMetaContent('meta[name="twitter:title"]', fullTitle);
  setMetaContent('meta[name="twitter:description"]', desc);

  setCanonical(canonicalUrl);
}

export default applySeo;
