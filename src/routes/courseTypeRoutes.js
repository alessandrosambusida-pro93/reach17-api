import { Router } from 'express';
import {
  createCourseType,
  deleteCourseType,
  listCourseTypes,
  updateCourseType,
} from '../controllers/courseTypeController.js';

export const courseTypeRouter = Router();

// Collego ogni metodo HTTP alla sua azione
courseTypeRouter.get('/', listCourseTypes);
courseTypeRouter.post('/', createCourseType);
courseTypeRouter.put('/:id', updateCourseType);
courseTypeRouter.delete('/:id', deleteCourseType);
