import { rateLimit } from 'express-rate-limit';
import { HttpError } from '../errors/HttpError.js';

const ONE_MINUTE = 60 * 1000;

// Accetto al massimo 100 richieste al minuto da ogni indirizzo IP
export const rateLimiter = rateLimit({
  windowMs: ONE_MINUTE,
  limit: 100,
  // Comunico il limite con gli header standard ed escludo quelli vecchi
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  // Passo l'errore al gestore comune, così la risposta ha sempre la stessa forma
  handler: (req, res, next) => {
    next(new HttpError(429, 'Troppe richieste: riprova tra un minuto'));
  },
});
