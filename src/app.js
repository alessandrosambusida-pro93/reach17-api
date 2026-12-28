import express from 'express';

export const app = express();

// Nascondo che uso Express, per non dare informazioni utili a chi attacca
app.disable('x-powered-by');

// Leggo il JSON inviato nelle richieste e lo rendo disponibile in req.body
app.use(express.json());

// Offro una rotta semplice per sapere se le API sono attive
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});
