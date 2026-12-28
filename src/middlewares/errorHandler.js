import { translateDatabaseError } from '../errors/databaseErrors.js';
import { HttpError } from '../errors/HttpError.js';

// Traduco gli errori che Express genera quando legge il JSON
const bodyErrorMessages = {
  'entity.parse.failed': 'Il JSON inviato non è valido',
  'entity.too.large': 'Il contenuto inviato è troppo grande',
};

// Rispondo 404 quando nessuna rotta corrisponde alla richiesta
export function notFoundHandler(req, res, next) {
  next(new HttpError(404, 'Risorsa non trovata'));
}

// Scelgo il messaggio da mostrare senza rivelare dettagli interni
function getPublicMessage(error, status) {
  if (error instanceof HttpError) {
    return error.message;
  }
  if (status >= 500) {
    return 'Errore interno del server';
  }
  return bodyErrorMessages[error.type] ?? 'Richiesta non valida';
}

// Raccolgo qui tutti gli errori e rispondo sempre con lo stesso formato JSON
export function errorHandler(error, req, res, next) {
  // Se la risposta è già partita, lascio che sia Express a chiuderla
  if (res.headersSent) {
    next(error);
    return;
  }

  // Traduco gli errori del database, per esempio un nome duplicato
  const publicError = translateDatabaseError(error);
  const status = publicError.status ?? 500;

  // Registro i dettagli solo nel terminale, dove li vedo soltanto io
  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({ error: getPublicMessage(publicError, status) });
}
