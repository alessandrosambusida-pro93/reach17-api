import { Router } from 'express';
import {
  createCourse,
  deleteCourse,
  listCourses,
  updateCourse,
} from '../controllers/courseController.js';

export const courseRouter = Router();

// Collego ogni metodo HTTP alla sua azione
courseRouter.get('/', listCourses);
courseRouter.post('/', createCourse);
courseRouter.put('/:id', updateCourse);
courseRouter.delete('/:id', deleteCourse);
