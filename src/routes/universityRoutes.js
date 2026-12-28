import { Router } from 'express';
import {
  createUniversity,
  deleteUniversity,
  listUniversities,
  updateUniversity,
} from '../controllers/universityController.js';

export const universityRouter = Router();

// Collego ogni metodo HTTP alla sua azione
universityRouter.get('/', listUniversities);
universityRouter.post('/', createUniversity);
universityRouter.put('/:id', updateUniversity);
universityRouter.delete('/:id', deleteUniversity);
