import { HttpError } from '../errors/HttpError.js';
import * as courseService from '../services/courseService.js';
import { toPage } from '../utils/pagination.js';
import {
  parseFilter,
  parseId,
  parseName,
  parsePagination,
} from '../validators/requestValidators.js';

// Uso lo stesso limite della colonna name nel database
const NAME_MAX_LENGTH = 150;
const NOT_FOUND_MESSAGE = 'Corso non trovato';

// Controllo i dati del corso in un solo punto, per inserimento e modifica
function parseCourse(body) {
  return {
    name: parseName(body?.name, NAME_MAX_LENGTH),
    courseTypeId: parseId(body?.courseTypeId, 'courseTypeId'),
  };
}

// Rispondo con una pagina di corsi, filtrati per nome e tipologia se richiesto
export async function listCourses(req, res) {
  const pagination = parsePagination(req.query);
  const filters = {
    name: parseFilter(req.query.name, 'name'),
    type: parseFilter(req.query.type, 'type'),
  };

  const result = await courseService.findCourses(filters, pagination);
  res.status(200).json(toPage(result, pagination));
}

// Controllo i dati, creo il corso e rispondo 201
export async function createCourse(req, res) {
  const courseData = parseCourse(req.body);

  const course = await courseService.createCourse(courseData);
  res.status(201).json(course);
}

// Modifico il corso oppure rispondo 404 se non esiste
export async function updateCourse(req, res) {
  const id = parseId(req.params.id);
  const courseData = parseCourse(req.body);

  const isUpdated = await courseService.updateCourse(id, courseData);
  if (!isUpdated) {
    throw new HttpError(404, NOT_FOUND_MESSAGE);
  }
  res.status(200).json({ id, ...courseData });
}

// Cancello il corso e rispondo 204, senza contenuto
export async function deleteCourse(req, res) {
  const id = parseId(req.params.id);

  const isDeleted = await courseService.deleteCourse(id);
  if (!isDeleted) {
    throw new HttpError(404, NOT_FOUND_MESSAGE);
  }
  res.status(204).end();
}

// Leggo dall'indirizzo gli id del corso e dell'ateneo
function parseCourseUniversityIds(params) {
  return {
    courseId: parseId(params.id),
    universityId: parseId(params.universityId, 'universityId'),
  };
}

// Associo il corso all'ateneo oppure rispondo 404 se uno dei due non esiste
export async function addCourseUniversity(req, res) {
  const { courseId, universityId } = parseCourseUniversityIds(req.params);

  const isAdded = await courseService.addUniversityToCourse(
    courseId,
    universityId,
  );
  if (!isAdded) {
    throw new HttpError(404, 'Corso o ateneo non trovato');
  }
  res.status(204).end();
}

// Tolgo il corso dall'ateneo oppure rispondo 404 se non erano associati
export async function removeCourseUniversity(req, res) {
  const { courseId, universityId } = parseCourseUniversityIds(req.params);

  const isRemoved = await courseService.removeUniversityFromCourse(
    courseId,
    universityId,
  );
  if (!isRemoved) {
    throw new HttpError(404, 'Il corso non è associato a questo ateneo');
  }
  res.status(204).end();
}
