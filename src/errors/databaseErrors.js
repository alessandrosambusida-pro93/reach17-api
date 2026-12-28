import { HttpError } from './HttpError.js';

const inUseResponse = [
  409,
  "Non posso cancellare l'elemento perché è usato da altri dati",
];
const missingReferenceResponse = [
  400,
  'Un elemento collegato non esiste: controlla gli id inviati',
];

// Associo i codici di errore del database a una risposta comprensibile
const databaseErrors = {
  ER_DUP_ENTRY: [409, 'Esiste già un elemento con questi dati'],
  // MySQL usa uno dei due codici in base ai permessi dell'utente
  ER_ROW_IS_REFERENCED: inUseResponse,
  ER_ROW_IS_REFERENCED_2: inUseResponse,
  ER_NO_REFERENCED_ROW: missingReferenceResponse,
  ER_NO_REFERENCED_ROW_2: missingReferenceResponse,
  ECONNREFUSED: [503, 'Database non disponibile: riprova tra poco'],
};

// Traduco gli errori che conosco e lascio invariati tutti gli altri
export function translateDatabaseError(error) {
  const knownError = databaseErrors[error.code];
  return knownError ? new HttpError(...knownError) : error;
}

// Riconosco quando MySQL rifiuta un collegamento verso un id che non esiste
export function isMissingReferenceError(error) {
  return databaseErrors[error.code] === missingReferenceResponse;
}
