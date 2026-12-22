import { STATUS_CODES } from 'http';
import { toScreamingSnakeCase } from '../src/string.utils';

describe('toScreamingSnakeCase', () => {
  // Expected values are the output of lodash's toUpper(snakeCase(value)), which this function replaces
  it.each([
    ['Bad Request', 'BAD_REQUEST'],
    ["I'm a teapot", 'IM_A_TEAPOT'],
    ['Can’t do it', 'CANT_DO_IT'],
    ['HTTP Version Not Supported', 'HTTP_VERSION_NOT_SUPPORTED'],
    ['BadRequest', 'BAD_REQUEST'],
    ['badRequest', 'BAD_REQUEST'],
    ['HTTPVersion', 'HTTP_VERSION'],
    ['XMLHttpRequest', 'XML_HTTP_REQUEST'],
    ['userID', 'USER_ID'],
    ['IDs', 'I_DS'],
    ['user_not_found', 'USER_NOT_FOUND'],
    ['USER-NOT-FOUND', 'USER_NOT_FOUND'],
    ['Invalid field: email', 'INVALID_FIELD_EMAIL'],
    ['  spaced   out  ', 'SPACED_OUT'],
    ['a.b,c;d', 'A_B_C_D'],
    ['error404', 'ERROR_404'],
    ['fooBar2Baz', 'FOO_BAR_2_BAZ'],
    ['404 Not Found', '404_NOT_FOUND'],
    ['1st try', '1ST_TRY'],
    ['22nd', '22ND'],
    ['11th', '11_TH'],
    ['the 3rd time', 'THE_3RD_TIME'],
    ['Accès refusé', 'ACCES_REFUSE'],
    ['Œuvre déjà créée', 'OEUVRE_DEJA_CREEE'],
    ['Ça marche', 'CA_MARCHE'],
    ['ÉcoleNormale', 'ECOLE_NORMALE'],
    ['straße', 'STRASSE'],
    ['Łódź', 'LODZ'],
    ['STRAẞE', 'STRASSE'],
    ['fooŧBar', 'FOOT_BAR'],
    // Only the Latin-1 letters have a case for lodash: other letters never start a new word
    ['fooǍBar', 'FOOǍ_BAR'],
    ['приветМир', 'ПРИВЕТМИР'],
    ['Hello 👋', 'HELLO_👋'],
    ['', ''],
    ['!?', ''],
  ])('formats %j as %j', (value: string, expected: string) => {
    expect(toScreamingSnakeCase(value)).toBe(expected);
  });

  it('formats every HTTP reason phrase as an upper case snake case code', () => {
    for (const reasonPhrase of Object.values(STATUS_CODES)) {
      expect(toScreamingSnakeCase(reasonPhrase as string)).toMatch(/^[A-Z0-9]+(_[A-Z0-9]+)*$/);
    }
  });
});
