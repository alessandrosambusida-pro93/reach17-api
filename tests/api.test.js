import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import sinon from 'sinon';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/database.js';

describe('API', () => {
  let execute;

  // Sostituisco il database con una funzione finta prima di ogni test
  beforeEach(() => {
    execute = sinon.stub(pool, 'execute');
  });

  afterEach(() => {
    sinon.restore();
  });

  // Tipologie e atenei seguono le stesse regole, quindi li provo insieme
  for (const path of ['/course-types', '/universities']) {
    describe(path, () => {
      it('crea un elemento e risponde 201', async () => {
        execute.resolves([{ insertId: 5 }]);

        const response = await request(app).post(path).send({ name: 'Prova' });

        assert.equal(response.status, 201);
        assert.deepEqual(response.body, { id: 5, name: 'Prova' });
      });

      it('risponde 400 senza interrogare il database se manca il nome', async () => {
        const response = await request(app).post(path).send({});

        assert.equal(response.status, 400);
        sinon.assert.notCalled(execute);
      });

      it('risponde 409 se il nome esiste già', async () => {
        execute.rejects({ code: 'ER_DUP_ENTRY' });

        const response = await request(app).post(path).send({ name: 'Prova' });

        assert.equal(response.status, 409);
      });

      it('modifica un elemento e risponde 200', async () => {
        execute.resolves([{ affectedRows: 1 }]);

        const response = await request(app)
          .put(`${path}/5`)
          .send({ name: 'Nuovo' });

        assert.equal(response.status, 200);
        assert.deepEqual(response.body, { id: 5, name: 'Nuovo' });
      });

      it('risponde 404 se modifico o cancello un elemento inesistente', async () => {
        execute.resolves([{ affectedRows: 0 }]);

        const updated = await request(app)
          .put(`${path}/999`)
          .send({ name: 'Nuovo' });
        const deleted = await request(app).delete(`${path}/999`);

        assert.equal(updated.status, 404);
        assert.equal(deleted.status, 404);
      });

      it('mostra un elenco diviso in pagine', async () => {
        const rows = [{ id: 1, name: 'Prova' }];
        execute.onFirstCall().resolves([rows]);
        execute.onSecondCall().resolves([[{ total: 3 }]]);

        const response = await request(app).get(`${path}?limit=1`);

        assert.equal(response.status, 200);
        assert.deepEqual(response.body, {
          data: rows,
          pagination: { page: 1, limit: 1, total: 3, totalPages: 3 },
        });
      });
    });
  }

  it('non cancella una tipologia usata da un corso e risponde 409', async () => {
    execute.rejects({ code: 'ER_ROW_IS_REFERENCED' });

    const response = await request(app).delete('/course-types/1');

    assert.equal(response.status, 409);
  });

  it('crea un corso e risponde 201', async () => {
    execute.resolves([{ insertId: 3 }]);

    const response = await request(app)
      .post('/courses')
      .send({ name: 'Etica', courseTypeId: 1 });

    assert.equal(response.status, 201);
    assert.deepEqual(response.body, { id: 3, name: 'Etica', courseTypeId: 1 });
  });

  it('risponde 400 se la tipologia del corso non esiste', async () => {
    execute.rejects({ code: 'ER_NO_REFERENCED_ROW' });

    const response = await request(app)
      .post('/courses')
      .send({ name: 'Etica', courseTypeId: 999 });

    assert.equal(response.status, 400);
  });

  it('modifica e cancella un corso', async () => {
    execute.resolves([{ affectedRows: 1 }]);

    const updated = await request(app)
      .put('/courses/3')
      .send({ name: 'Etica', courseTypeId: 1 });
    const deleted = await request(app).delete('/courses/3');

    assert.equal(updated.status, 200);
    assert.equal(deleted.status, 204);
  });

  it('risponde 404 se il corso non esiste', async () => {
    execute.resolves([{ affectedRows: 0 }]);
    const updated = await request(app)
      .put('/courses/999')
      .send({ name: 'Etica', courseTypeId: 1 });
    const deleted = await request(app).delete('/courses/999');

    execute.rejects({ code: 'ER_NO_REFERENCED_ROW' });
    const associated = await request(app).put('/courses/999/universities/1');

    assert.equal(updated.status, 404);
    assert.equal(deleted.status, 404);
    assert.equal(associated.status, 404);
  });

  it('applica insieme i filtri per nome e tipologia', async () => {
    execute.onFirstCall().resolves([[]]);
    execute.onSecondCall().resolves([[{ total: 0 }]]);

    const response = await request(app).get('/courses?name=etica&type=Sociale');

    assert.equal(response.status, 200);
    assert.deepEqual(execute.secondCall.args[1], ['%etica%', 'Sociale']);
  });

  it('associa un corso a un ateneo e risponde 204', async () => {
    execute.resolves([{ affectedRows: 1 }]);

    const response = await request(app).put('/courses/3/universities/4');

    assert.equal(response.status, 204);
    assert.deepEqual(execute.firstCall.args[1], [3, 4]);
  });

  it('risponde 404 se tolgo un’associazione che non esiste', async () => {
    execute.resolves([{ affectedRows: 0 }]);

    const response = await request(app).delete('/courses/3/universities/4');

    assert.equal(response.status, 404);
  });

  it('risponde 404 a un indirizzo sconosciuto e 400 a un JSON rotto', async () => {
    const unknown = await request(app).get('/ciao');
    const broken = await request(app)
      .post('/courses')
      .set('Content-Type', 'application/json')
      .send('{rotto');

    assert.equal(unknown.status, 404);
    assert.equal(broken.status, 400);
  });

  it('non rivela i dettagli di un errore interno', async () => {
    // Nascondo il messaggio nel terminale, perché qui l'errore è voluto
    sinon.stub(console, 'error');
    execute.rejects(new Error('Dettaglio segreto'));

    const response = await request(app).get('/courses');

    assert.equal(response.status, 500);
    assert.deepEqual(response.body, { error: 'Errore interno del server' });
  });
});
