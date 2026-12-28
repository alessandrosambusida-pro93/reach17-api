import mysql from 'mysql2/promise';
import { env } from './env.js';

// Verifico se il database è sul mio stesso computer
const isLocalDatabase = ['127.0.0.1', 'localhost'].includes(env.database.host);

// Creo un gruppo di connessioni da riutilizzare, invece di aprirne una per ogni richiesta
export const pool = mysql.createPool({
  ...env.database,
  // Apro al massimo 10 connessioni insieme, per non sovraccaricare MySQL
  connectionLimit: 10,
  // Metto in attesa al massimo 100 richieste, poi rispondo con un errore
  queueLimit: 100,
  // Accetto la chiave pubblica di MySQL solo in locale, dove i dati non passano dalla rete
  allowPublicKeyRetrieval: isLocalDatabase,
});
