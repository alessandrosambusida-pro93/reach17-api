import { app } from './app.js';
import { pool } from './config/database.js';
import { env } from './config/env.js';

// Controllo il database prima di accettare richieste
try {
  await pool.query('SELECT 1');
  console.log('Database collegato');
} catch (error) {
  console.error('Non riesco a collegarmi al database:', error.message);
  process.exit(1);
}

// Avvio le API e segnalo se la porta non è disponibile
const server = app.listen(env.port, (error) => {
  if (error) {
    console.error('Non riesco ad avviare il server:', error.message);
    process.exit(1);
  }
  console.log(`API attive su http://localhost:${env.port}`);
});

// Quando fermo il programma, finisco le richieste in corso e chiudo il database
function shutdown() {
  server.close(async () => {
    await pool.end();
    console.log('Server fermato');
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
