import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import sinon from 'sinon';
import { pool } from '../src/config/database.js';
import * as courseService from '../src/services/courseService.js';

describe('courseService', () => {
  let execute;

  // Sostituisco il database con una funzione finta prima di ogni test
  beforeEach(() => {
    execute = sinon.stub(pool, 'execute');
  });

  // Rimetto tutto com'era, così ogni test è indipendente dagli altri
  afterEach(() => {
    sinon.restore();
  });

  it('passa i filtri come valori separati dalla query', async () => {
    execute.onFirstCall().resolves([[]]);
    execute.onSecondCall().resolves([[{ total: 0 }]]);
    const attack = "' OR 1=1 --";

    await courseService.findCourses({ name: attack }, { page: 2, limit: 10 });

    const [query, values] = execute.firstCall.args;
    assert.ok(!query.includes(attack));
    assert.deepEqual(values, [`%${attack}%`, '10', '10']);
  });

  it('tratta i simboli speciali di LIKE come testo normale', async () => {
    execute.onFirstCall().resolves([[]]);
    execute.onSecondCall().resolves([[{ total: 0 }]]);

    await courseService.findCourses({ name: '100%' }, { page: 1, limit: 20 });

    assert.equal(execute.firstCall.args[1][0], '%100\\%%');
  });

  it('mostra un elenco vuoto per un corso senza atenei', async () => {
    const row = {
      id: 1,
      name: 'Etica',
      courseTypeId: 4,
      courseTypeName: 'Culturale',
      universities: null,
    };
    execute.onFirstCall().resolves([[row]]);
    execute.onSecondCall().resolves([[{ total: 1 }]]);

    const result = await courseService.findCourses({}, { page: 1, limit: 20 });

    assert.deepEqual(result, {
      rows: [
        {
          id: 1,
          name: 'Etica',
          courseType: { id: 4, name: 'Culturale' },
          universities: [],
        },
      ],
      total: 1,
    });
  });

  it('segnala quando il corso o l’ateneo da associare non esiste', async () => {
    execute.rejects({ code: 'ER_NO_REFERENCED_ROW' });

    assert.equal(await courseService.addUniversityToCourse(1, 999), false);
  });

  it('non nasconde gli errori che non riconosce', async () => {
    execute.rejects(new Error('Connessione persa'));

    await assert.rejects(courseService.addUniversityToCourse(1, 1), {
      message: 'Connessione persa',
    });
  });
});
