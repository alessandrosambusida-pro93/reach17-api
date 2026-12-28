import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  parseFilter,
  parseId,
  parseName,
  parsePagination,
} from '../src/validators/requestValidators.js';

describe('parseId', () => {
  it('accetta un intero positivo e lo restituisce come numero', () => {
    assert.equal(parseId('7'), 7);
  });

  it('rifiuta tutto ciò che non è un intero positivo', () => {
    // Provo i valori che un utente potrebbe inviare per errore o per attacco
    const invalidValues = ['0', '-1', '1.5', 'abc', '', '1 OR 1=1', undefined];

    for (const value of invalidValues) {
      assert.throws(() => parseId(value), { status: 400 });
    }
  });

  it('indica nel messaggio quale campo è sbagliato', () => {
    assert.throws(() => parseId('abc', 'courseTypeId'), {
      message: /courseTypeId/,
    });
  });
});

describe('parseName', () => {
  it('toglie gli spazi superflui', () => {
    assert.equal(parseName('  Etica ', 100), 'Etica');
  });

  it('rifiuta un nome mancante, vuoto o che non è un testo', () => {
    for (const value of [undefined, '', '   ', 123, {}]) {
      assert.throws(() => parseName(value, 100), { status: 400 });
    }
  });

  it('accetta la lunghezza massima e rifiuta un carattere in più', () => {
    assert.equal(parseName('a'.repeat(100), 100).length, 100);
    assert.throws(() => parseName('a'.repeat(101), 100), { status: 400 });
  });
});

describe('parseFilter', () => {
  it('ignora un filtro mancante o vuoto', () => {
    assert.equal(parseFilter(undefined, 'name'), undefined);
    assert.equal(parseFilter('  ', 'name'), undefined);
  });

  it('rifiuta un filtro ripetuto', () => {
    assert.throws(() => parseFilter(['a', 'b'], 'name'), { status: 400 });
  });
});

describe('parsePagination', () => {
  it('usa i valori predefiniti quando non indico nulla', () => {
    assert.deepEqual(parsePagination({}), { page: 1, limit: 20 });
  });

  it('rifiuta un limite superiore a 100', () => {
    assert.throws(() => parsePagination({ limit: '101' }), { status: 400 });
  });
});
