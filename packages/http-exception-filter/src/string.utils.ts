/*!
 * The deburr map, the word ranges and the word patterns below are ported from Lodash 4.18.1 <https://lodash.com/>
 *
 * Copyright OpenJS Foundation and other contributors <https://openjsf.org/>
 *
 * Based on Underscore.js, copyright Jeremy Ashkenas,
 * DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>
 *
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of this software and associated documentation files (the
 * "Software"), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish,
 * distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to
 * the following conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
 * LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
 * OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
 * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

/**
 * Replacement of lodash's `toUpper(snakeCase(value))`, which this package used to build error codes.
 *
 * It follows lodash's steps: deburr the Latin letters, drop the apostrophes, split the words,
 * lower case them, join them with `_`, then upper case the result.
 * The word ranges and patterns are lodash's, so the error codes stay the same for any input.
 * The notice above is a `/*!` comment so that the build keeps it in the published package.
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
  Ŧ: 'T',
  ŧ: 't',
  ſ: 's',
};

/** Latin-1 Supplement and Latin Extended-A letters */
const LATIN_LETTER: RegExp = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g;
/** Combining diacritical marks, half marks and marks for symbols */
const COMBINING_MARK: RegExp = /[\u0300-\u036f\ufe20-\ufe2f\u20d0-\u20ff]/g;
const APOSTROPHE: RegExp = /['\u2019]/g;

/** Strings made of ASCII letters, digits and spaces only, without camelCase, split on the spaces */
const HAS_COMPOUND_WORD: RegExp = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/;
const ASCII_WORD: RegExp = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g;

// Character ranges, as lodash defines them: only the Latin-1 letters have a case,
// any other letter (e.g. Cyrillic, CJK or Latin Extended-B) is a caseless "misc" letter.
const ASTRAL_RANGE: string = '\\ud800-\\udfff';
const COMBO_RANGE: string = '\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff';
const DINGBAT_RANGE: string = '\\u2700-\\u27bf';
const LOWER_RANGE: string = 'a-z\\xdf-\\xf6\\xf8-\\xff';
const UPPER_RANGE: string = 'A-Z\\xc0-\\xd6\\xd8-\\xde';
const VARIATION_RANGE: string = '\\ufe0e\\ufe0f';
const BREAK_RANGE: string = [
  // Math operators
  '\\xac\\xb1\\xd7\\xf7',
  // Non-characters
  '\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf',
  // Punctuation
  '\\u2000-\\u206f',
  // Spaces
  ' \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000-\\u200a\\u202f\\u205f\\u3000',
].join('');

const BREAK: string = `[${BREAK_RANGE}]`;
const LOWER: string = `[${LOWER_RANGE}]`;
const UPPER: string = `[${UPPER_RANGE}]`;
const MISC: string = `[^${ASTRAL_RANGE}${BREAK_RANGE}\\d${DINGBAT_RANGE}${LOWER_RANGE}${UPPER_RANGE}]`;
const MISC_LOWER: string = `(?:${LOWER}|${MISC})`;
const MISC_UPPER: string = `(?:${UPPER}|${MISC})`;

// Emoji sequences: a dingbat, a flag or an astral symbol, with its modifiers and zero-width joiners
const FITZPATRICK: string = '\\ud83c[\\udffb-\\udfff]';
const MODIFIER: string = `(?:[${COMBO_RANGE}]|${FITZPATRICK})`;
const REGIONAL: string = '(?:\\ud83c[\\udde6-\\uddff]){2}';
const SURROGATE_PAIR: string = '[\\ud800-\\udbff][\\udc00-\\udfff]';
const OPT_VARIATION: string = `[${VARIATION_RANGE}]?`;
const OPT_JOIN: string = `(?:\\u200d(?:[^${ASTRAL_RANGE}]|${REGIONAL}|${SURROGATE_PAIR})${OPT_VARIATION}${MODIFIER}?)*`;
const EMOJI: string = `(?:[${DINGBAT_RANGE}]|${REGIONAL}|${SURROGATE_PAIR})${OPT_VARIATION}${MODIFIER}?${OPT_JOIN}`;

/**
 * A word, in order of precedence:
 * - `Request` in `BadRequest`, or `bad`
 * - `HTTP` in `HTTPVersion`
 * - a capitalised or lower case word
 * - an upper case word
 * - an ordinal, e.g. `1ST` or `22nd`
 * - a number
 * - an emoji
 * The apostrophes are dropped before the split, so lodash's contraction suffixes (`'s`, `'ll`, …) are left out.
 */
const COMPOUND_WORD: RegExp = new RegExp(
  [
    `${UPPER}?${LOWER}+(?=${BREAK}|${UPPER}|$)`,
    `${MISC_UPPER}+(?=${BREAK}|${UPPER}${MISC_LOWER}|$)`,
    `${UPPER}?${MISC_LOWER}+`,
    `${UPPER}+`,
    '\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])',
    '\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])',
    '\\d+',
    EMOJI,
  ].join('|'),
  'g',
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
 * Split a string into its words
 */
function words(value: string): string[] {
  return value.match(HAS_COMPOUND_WORD.test(value) ? COMPOUND_WORD : ASCII_WORD) ?? [];
}

/**
 * Format a string in upper case snake case
 *
 * @param value - string to format
 * @returns - ex `Bad Request` becomes `BAD_REQUEST`, `I'm a teapot` becomes `IM_A_TEAPOT`
 */
export function toScreamingSnakeCase(value: string): string {
  return words(deburr(value).replace(APOSTROPHE, ''))
    .map((word: string): string => word.toLowerCase())
    .join('_')
    .toUpperCase();
}
