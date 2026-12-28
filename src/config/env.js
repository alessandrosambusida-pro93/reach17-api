// Elenco le variabili senza le quali le API non possono funzionare
const requiredVariables = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];

const missingVariables = requiredVariables.filter((name) => !process.env[name]);

// Mi fermo subito, con un messaggio chiaro, se manca qualcosa
if (missingVariables.length > 0) {
  throw new Error(`Nel file .env mancano: ${missingVariables.join(', ')}`);
}

// Raccolgo qui tutta la configurazione, così il resto del codice non legge process.env
export const env = {
  port: Number(process.env.PORT) || 3000,
  database: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
};
