import { HttpError } from '../errors/HttpError.js';
import * as courseService from '../services/courseService.js';
import { parseId, parseName } from '../validators/requestValidators.js';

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

// Rispondo con l'elenco dei corsi
export async function listCourses(req, res) {
  const courses = await courseService.findCourses();
  res.status(200).json(courses);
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
