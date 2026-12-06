// Logos previously supplied for SSINT's storefront. Match the recorded publisher,
// not the card name, sport or game franchise. Unmatched records stay text-only.
const PUBLISHER_MARKS: ReadonlyArray<readonly [string, RegExp]> = [
  ["topps", /^(?:THE )?TOPPS\b/],
  ["wizards", /^(?:WIZARDS OF THE COAST\b|WOTC(?: INC)?$)/],
  ["bandai", /^BANDAI\b/],
  ["panini", /^PANINI\b/],
  ["upperdeck", /^(?:THE )?UPPER ?DECK\b/],
  ["bowman", /^BOWMAN\b/],
  ["cardfun", /^(?:CARD ?FUN\b|集卡社$)/],
  ["donruss", /^DONRUSS\b/],
  ["fleer", /^FLEER\b/],
  ["futera", /^FUTERA\b/],
  ["impel", /^IMPEL\b/],
  ["kakawow", /^KA ?KA ?WOW\b/],
  ["kayou", /^KAYOU\b/],
  ["leaf", /^LEAF(?: TRADING CARDS| INC| LLC)?$/],
  ["merlin", /^MERLIN(?: COLLECTIONS| PUBLISHING)?$/],
  ["opeechee", /^(?:O PEE CHEE|OPEECHEE)(?: COMPANY| CO)?$/],
  ["sage", /^SAGE(?: COLLECTIBLES| TRADING CARDS)?$/],
  ["score", /^SCORE(?: TRADING CARDS)?$/],
  ["skybox", /^SKY ?BOX\b/],
];

export function publisherMark(publisher?: string | null): string | null {
  if (!publisher || typeof publisher !== "string") return null;
  const key = publisher.normalize("NFKD").replace(/\p{M}/gu, "").toUpperCase()
    .replace(/[®™]/g, "").replace(/[^\p{L}\d]+/gu, " ").trim();
  if (/\b(?:X|AND|WITH|FOR)\b/.test(key) || /[+&/]/.test(publisher)) return null;
  const match = PUBLISHER_MARKS.find(([, pattern]) => pattern.test(key));
  return match ? `/publisher-logos/${match[0]}.png` : null;
}
