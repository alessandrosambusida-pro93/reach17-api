import { HttpError } from '../errors/HttpError.js';

// Uso lo stesso limite delle colonne INT UNSIGNED del database
const MAX_ID = 4294967295;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// Accetto solo numeri interi positivi e indico quale campo è sbagliato
export function parseId(value, fieldName = 'id') {
  const id = Number(value);

  if (!/^[1-9]\d*$/.test(String(value)) || id > MAX_ID) {
    throw new HttpError(
      400,
      `Il valore di ${fieldName} deve essere un numero intero positivo`,
    );
  }
  return id;
}

// Controllo il nome e tolgo gli spazi superflui all'inizio e alla fine
export function parseName(value, maxLength) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(
      400,
      'Il campo name è obbligatorio e deve essere un testo',
    );
  }

  const name = value.trim();

  if (name.length > maxLength) {
    throw new HttpError(
      400,
      `Il campo name può avere al massimo ${maxLength} caratteri`,
    );
  }
  return name;
}

// Leggo un filtro facoltativo: se manca o è vuoto, non lo applico
export function parseFilter(value, fieldName) {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    throw new HttpError(
      400,
      `Il filtro ${fieldName} va indicato una sola volta`,
    );
  }
  return value.trim() || undefined;
}

// Leggo la pagina richiesta e quanti elementi mostrare, con valori predefiniti
export function parsePagination(query) {
  const page = parseId(query.page ?? 1, 'page');
  const limit = parseId(query.limit ?? DEFAULT_LIMIT, 'limit');

  if (limit > MAX_LIMIT) {
    throw new HttpError(
      400,
      `Il valore di limit può essere al massimo ${MAX_LIMIT}`,
    );
  }
  return { page, limit };
}
