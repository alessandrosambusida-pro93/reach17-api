import { Router } from 'express';
import {
  addCourseUniversity,
  createCourse,
  deleteCourse,
  listCourses,
  removeCourseUniversity,
  updateCourse,
} from '../controllers/courseController.js';

export const courseRouter = Router();

// Collego ogni metodo HTTP alla sua azione
courseRouter.get('/', listCourses);
courseRouter.post('/', createCourse);
courseRouter.put('/:id', updateCourse);
courseRouter.delete('/:id', deleteCourse);

// Gestisco gli atenei in cui si svolge un corso
courseRouter.put('/:id/universities/:universityId', addCourseUniversity);
courseRouter.delete('/:id/universities/:universityId', removeCourseUniversity);
