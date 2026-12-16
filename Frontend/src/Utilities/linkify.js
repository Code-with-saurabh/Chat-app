const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const TLD =
  "com|net|org|io|dev|ai|app|co|in|info|xyz|gov|edu|me|tv|cloud|tech|online|site|store|blog|page|link|" +
  "uk|us|ca|au|de|fr|nl|jp|ru|cn|br|it|es|se|no|kr|za|nz|ie|ch|eu|sh|gg|gl|ly|ws|to|fm";

const URL_SOURCE = String.raw`(?:https?:\/\/|www\.)[^\s<>"'()\[\]]+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:${TLD})(?::\d{2,5})?(?:\/[^\s<>"'()\[\]]*)?`;

const TRAILING = /[.,;:!?…]+$/;

export const isUrlToken = (value) => /^(?:https?:\/\/|www\.)/i.test(value);

export const hrefFor = (value) => (/^https?:\/\//i.test(value) ? value : `https://${value}`);

export const tokenizeText = (text, mentionNames = []) => {
  if (!text) return [];

  const patterns = [];
  if (mentionNames?.length) patterns.push(`@(?:${mentionNames.map(escapeRegex).join("|")})`);
  patterns.push(URL_SOURCE);

  const regex = new RegExp(`(${patterns.join("|")})`, "gi");
  const parts = [];
  let last = 0;
  let match;

  while ((match = regex.exec(text))) {
    let token = match[1];
    const index = match.index;

    const trimmed = token.match(TRAILING);
    if (trimmed) {
      const shorter = token.slice(0, token.length - trimmed[0].length);
      if (!shorter) continue;
      token = shorter;
      regex.lastIndex = index + token.length;
    }

    const prev = index > 0 ? text[index - 1] : "";
    const isMention = token.startsWith("@");
    const isPlainDomain = !isMention && !isUrlToken(token);
    if (isPlainDomain && /[\w@./-]$/.test(prev)) continue;

    if (index > last) parts.push({ type: "text", value: text.slice(last, index) });
    parts.push({ type: isMention ? "mention" : "link", value: token });
    last = index + token.length;
  }

  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
};
