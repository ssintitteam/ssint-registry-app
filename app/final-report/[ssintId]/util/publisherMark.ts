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


// Explicit imprint/title labels recorded in SSINT. The logo identifies the
// named brand; it does not infer an unrecorded legal publisher or endorsement.
const RECORDED_MARKS: ReadonlyArray<readonly [string, RegExp]> = [
  ["pokemon", /^(?:POKEMON(?: GAME(?: PLAY POKEMON)?| TCG| TRADING CARD GAME)?|POCKET MONSTERS CARD GAME)$/],
  ["yugioh", /^(?:YU GI OH|YUGIOH)(?: TCG| TRADING CARD GAME)?$/],
  ["dragon-ball", /^DRAGON BALL SUPER CARD GAME$/],
  ["goddess", /^GODDESS STORY(?: 女神の物语)?$/u],
  ["weiss", /^WEI(?:SS|ẞ) SCHWARZ(?: FRIEREN)?$/u],
  ["magic", /^MAGIC THE GATHERING$/],
  ["sorcery", /^SORCERY(?: CONTESTED REALM)?$/],
  ["akora", /^AKORA(?: CARDS)?(?: アコラカード)?$/u],
  ["rittenhouse", /^RITTENHOUSE ARCHIVES(?: MARVEL| LTD)?$/],
  ["bushiroad", /^(?:BUSHIROAD(?: KING OF PRO WRESTLING)?|CARDFIGHT VANGUARD)$/],
  ["bandai", /^UNION ARENA(?: ユニオンアリーナ)?$/u],
  ["nintendo", /^NINTENDO(?: SUPER MARIO| CO LTD)?$/],
  ["marvel-comics", /^MARVEL COMICS$/],
  ["lorcana", /^(?:DISNEY )?LORCANA(?: TRADING CARD GAME)?$/],
  ["starwars-unlimited", /^STAR WARS UNLIMITED$/],
  ["magic-sponge", /^MAGIC ?SPONGE ?77$/],
  ["gas", /^GAS TRADING CARDS$/],
  ["mint9", /^MINT ?9 COLLECTIBLES(?: X STAR WARS)?$/],
  ["comic-images", /^COMIC IMAGES(?: INC)?$/],
  ["leaf", /^LEAF (?:IN THE GAME USED SPORTS|METAL\b.*|PRO SET SOCCER|FUTURES MULTI SPORT|EXOTIC\b.*|SPORTS HEROES|POP CENTURY|GOAL SOCCER|FLASH)$/],
  ["wizards", /^WOTC MAGIC THE GATHERING$/],
  ["merlin", /^MERLIN (?:PREMIER GOLD|POKEMON)$/],
  ["panini", /^FIGURINE PANINI PANINI S FOOTBALL 84$/],
  ["fleer", /^95 FLEER ULTRA$/],
  ["futera", /^MANCHESTER UNITED FUTERA$/],
  ["topps", /^TOPPS (?:CHROME WWE X CACTUS JACK|X WALKERTKL UCC GOLD|GOLD X DOALY|CHROME X SIDEMEN|WWE X BAPE|U S OLYMPIC PARALYMPIC TEAM AND HOPEFULS|FINEST X MEN 97)$/],
];

export function publisherMark(publisher?: string | null): string | null {
  if (!publisher || typeof publisher !== "string") return null;
  const key = publisher.replace(/×/g, " X ").replace(/[®™]/g, "").normalize("NFKD").replace(/\p{M}/gu, "").toUpperCase()
    .replace(/[®™]/g, "").replace(/[^\p{L}\d]+/gu, " ").trim();
  const recorded = RECORDED_MARKS.find(([, pattern]) => pattern.test(key));
  if (recorded) return `/publisher-logos/${recorded[0]}.png`;
  if (/\b(?:X|AND|WITH|FOR)\b/.test(key) || /[+&/]/.test(publisher)) return null;
  const match = PUBLISHER_MARKS.find(([, pattern]) => pattern.test(key));
  return match ? `/publisher-logos/${match[0]}.png` : null;
}
