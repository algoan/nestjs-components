/**
 * Replacement of lodash's `toUpper(snakeCase(value))`, which this package used to build error codes.
 *
 * It follows lodash's steps: deburr the Latin letters, drop the apostrophes, split the words,
 * then join them with `_`. The result is the same as lodash's for ASCII and Latin text,
 * such as the HTTP reason phrases and English or French messages.
 */

/**
 * Letters that do not decompose into a base letter and combining marks, as lodash's `deburr` maps them
 */
const LATIN_LIGATURES: Record<string, string> = {
  Æ: 'Ae',
  æ: 'ae',
  Ð: 'D',
  ð: 'd',
  Ø: 'O',
  ø: 'o',
  Þ: 'Th',
  þ: 'th',
  ß: 'ss',
  Đ: 'D',
  đ: 'd',
  Ħ: 'H',
  ħ: 'h',
  ı: 'i',
  Ĳ: 'IJ',
  ĳ: 'ij',
  ĸ: 'k',
  Ŀ: 'L',
  ŀ: 'l',
  Ł: 'L',
  ł: 'l',
  ŉ: "'n",
  Ŋ: 'N',
  ŋ: 'n',
  Œ: 'Oe',
  œ: 'oe',
  ſ: 's',
};

/** Latin-1 Supplement and Latin Extended-A letters */
const LATIN_LETTER: RegExp = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g;
/** Combining diacritical marks, half marks and marks for symbols */
const COMBINING_MARK: RegExp = /[\u0300-\u036f\ufe20-\ufe2f\u20d0-\u20ff]/g;
const APOSTROPHE: RegExp = /['\u2019]/g;

const UPPER: string = '\\p{Lu}';
const LOWER: string = '\\p{Ll}';
/** A letter that is neither upper nor lower case, e.g. a CJK character */
const MISC: string = '[\\p{Lt}\\p{Lm}\\p{Lo}]';
const MISC_UPPER: string = `(?:${UPPER}|${MISC})`;
const MISC_LOWER: string = `(?:${LOWER}|${MISC})`;
const BREAK: string = '[^\\p{L}\\p{N}]';

/**
 * A word, in order of precedence:
 * - `Request` in `BadRequest`, or `bad`
 * - `HTTP` in `HTTPVersion`
 * - a capitalised or lower case word
 * - an upper case word
 * - an ordinal, e.g. `1ST` or `22nd`
 * - a number
 */
const WORD: RegExp = new RegExp(
  [
    `${UPPER}?${LOWER}+(?=${BREAK}|${UPPER}|$)`,
    `${MISC_UPPER}+(?=${BREAK}|${UPPER}${MISC_LOWER}|$)`,
    `${UPPER}?${MISC_LOWER}+`,
    `${UPPER}+`,
    '[0-9]*(?:1ST|2ND|3RD|(?![123])[0-9]TH)(?=\\b|[a-z_])',
    '[0-9]*(?:1st|2nd|3rd|(?![123])[0-9]th)(?=\\b|[A-Z_])',
    '[0-9]+',
  ].join('|'),
  'gu',
);

/**
 * Replace the accented Latin letters with their base letters
 */
function deburr(value: string): string {
  return value
    .replace(
      LATIN_LETTER,
      (letter: string): string => LATIN_LIGATURES[letter] ?? letter.normalize('NFD').replace(COMBINING_MARK, ''),
    )
    .replace(COMBINING_MARK, '');
}

/**
 * Format a string in upper case snake case
 *
 * @param value - string to format
 * @returns - ex `Bad Request` becomes `BAD_REQUEST`, `I'm a teapot` becomes `IM_A_TEAPOT`
 */
export function toScreamingSnakeCase(value: string): string {
  const words: string[] = deburr(value).replace(APOSTROPHE, '').match(WORD) ?? [];

  return words.join('_').toUpperCase();
}
