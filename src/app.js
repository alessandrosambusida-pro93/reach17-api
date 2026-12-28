import express from 'express';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { rateLimiter } from './middlewares/rateLimiter.js';
import { courseTypeRouter } from './routes/courseTypeRoutes.js';
import { universityRouter } from './routes/universityRoutes.js';
import { courseRouter } from './routes/courseRoutes.js';

export const app = express();

// Nascondo che uso Express, per non dare informazioni utili a chi attacca
app.disable('x-powered-by');

// Limito le richieste prima di tutto il resto, così quelle in eccesso costano poco
app.use(rateLimiter);

// Leggo il JSON inviato nelle richieste e rifiuto quelli oltre i 10 KB
app.use(express.json({ limit: '10kb' }));

// Offro una rotta semplice per sapere se le API sono attive
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Collego le rotte delle tipologie di corso
app.use('/course-types', courseTypeRouter);

// Collego le rotte degli atenei
app.use('/universities', universityRouter);

// Collego le rotte dei corsi
app.use('/courses', courseRouter);

// Gestisco gli errori per ultimi, dopo tutte le rotte
app.use(notFoundHandler);
app.use(errorHandler);
