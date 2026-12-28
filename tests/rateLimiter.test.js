import assert from 'node:assert/strict';
import { it } from 'node:test';
import request from 'supertest';
import { app } from '../src/app.js';

it('accetta 100 richieste al minuto e rifiuta la successiva', async () => {
  for (let count = 0; count < 100; count += 1) {
    const response = await request(app).get('/health');
    assert.equal(response.status, 200);
  }

  const response = await request(app).get('/health');
  assert.equal(response.status, 429);
});
