import { HttpError } from '../errors/HttpError.js';
import * as universityService from '../services/universityService.js';
import { toPage } from '../utils/pagination.js';
import {
  parseId,
  parseName,
  parsePagination,
} from '../validators/requestValidators.js';

// Uso lo stesso limite della colonna name nel database
const NAME_MAX_LENGTH = 150;
const NOT_FOUND_MESSAGE = 'Ateneo non trovato';

// Rispondo con una pagina dell'elenco degli atenei
export async function listUniversities(req, res) {
  const pagination = parsePagination(req.query);

  const result = await universityService.findUniversities(pagination);
  res.status(200).json(toPage(result, pagination));
}

// Controllo il nome, creo l'ateneo e rispondo 201
export async function createUniversity(req, res) {
  const name = parseName(req.body?.name, NAME_MAX_LENGTH);

  const university = await universityService.createUniversity(name);
  res.status(201).json(university);
}

// Modifico l'ateneo oppure rispondo 404 se non esiste
export async function updateUniversity(req, res) {
  const id = parseId(req.params.id);
  const name = parseName(req.body?.name, NAME_MAX_LENGTH);

  const isUpdated = await universityService.updateUniversity(id, name);
  if (!isUpdated) {
    throw new HttpError(404, NOT_FOUND_MESSAGE);
  }
  res.status(200).json({ id, name });
}

// Cancello l'ateneo e rispondo 204, senza contenuto
export async function deleteUniversity(req, res) {
  const id = parseId(req.params.id);

  const isDeleted = await universityService.deleteUniversity(id);
  if (!isDeleted) {
    throw new HttpError(404, NOT_FOUND_MESSAGE);
  }
  res.status(204).end();
}
