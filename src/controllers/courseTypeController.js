import { HttpError } from '../errors/HttpError.js';
import * as courseTypeService from '../services/courseTypeService.js';
import { toPage } from '../utils/pagination.js';
import {
  parseId,
  parseName,
  parsePagination,
} from '../validators/requestValidators.js';

// Uso lo stesso limite della colonna name nel database
const NAME_MAX_LENGTH = 100;
const NOT_FOUND_MESSAGE = 'Tipologia di corso non trovata';

// Rispondo con una pagina dell'elenco delle tipologie
export async function listCourseTypes(req, res) {
  const pagination = parsePagination(req.query);

  const result = await courseTypeService.findCourseTypes(pagination);
  res.status(200).json(toPage(result, pagination));
}
// Controllo il nome, creo la tipologia e rispondo 201
export async function createCourseType(req, res) {
  const name = parseName(req.body?.name, NAME_MAX_LENGTH);

  const courseType = await courseTypeService.createCourseType(name);
  res.status(201).json(courseType);
}

// Modifico la tipologia oppure rispondo 404 se non esiste
export async function updateCourseType(req, res) {
  const id = parseId(req.params.id);
  const name = parseName(req.body?.name, NAME_MAX_LENGTH);

  const isUpdated = await courseTypeService.updateCourseType(id, name);
  if (!isUpdated) {
    throw new HttpError(404, NOT_FOUND_MESSAGE);
  }
  res.status(200).json({ id, name });
}

// Cancello la tipologia e rispondo 204, senza contenuto
export async function deleteCourseType(req, res) {
  const id = parseId(req.params.id);

  const isDeleted = await courseTypeService.deleteCourseType(id);
  if (!isDeleted) {
    throw new HttpError(404, NOT_FOUND_MESSAGE);
  }
  res.status(204).end();
}
