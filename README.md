# Reach17 API

API JSON RESTful per catalogare i corsi di Reach17, una piattaforma di formazione basata sugli Obiettivi di Sviluppo Sostenibile delle Nazioni Unite.

Con queste API posso:

- inserire, modificare e cancellare tipologie di corso, corsi e atenei;
- associare un corso a uno o più atenei;
- visualizzare i corsi con i loro atenei, filtrandoli per nome e tipologia.

## Tecnologie

- **Node.js** ed **Express 5** per le API
- **MySQL 8.4** con **mysql2** per i dati
- **express-rate-limit** per limitare le richieste
- **node:test**, **Sinon** e **Supertest** per i test
- **ESLint**, **Prettier** e **GitHub Actions** per la qualità del codice

## Installazione

Servono Node.js 22.13 o successivo, MySQL 8 e Git.

### 1. Scarico il progetto

```bash
git clone https://github.com/alessandrosambusida-pro93/reach17-api.git
cd reach17-api
npm install
```

### 2. Creo il database

```bash
mysql -u root -p --default-character-set=utf8mb4 -e "source migrations.sql"
```

Su Windows, se il comando `mysql` non viene riconosciuto, uso il percorso completo in PowerShell:

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p --default-character-set=utf8mb4 -e "source migrations.sql"
```

### 3. Creo l'utente per le API

Entro in MySQL come `root` ed eseguo queste istruzioni, scegliendo una password:

```sql
CREATE USER 'reach17_app'@'localhost' IDENTIFIED BY 'LA_MIA_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON reach17.* TO 'reach17_app'@'localhost';
```

L'utente può gestire i dati, ma non modificare o cancellare le tabelle.

### 4. Configuro la connessione

```bash
cp .env.example .env
```

Nel file `.env` scrivo la password scelta dopo `DB_PASSWORD=`.

### 5. Avvio le API

```bash
npm start
```

Le API rispondono su `http://localhost:3000`. Per controllare che siano attive apro `http://localhost:3000/health`.

## Comandi

| Comando                 | Cosa fa                                        |
| ----------------------- | ---------------------------------------------- |
| `npm start`             | Avvia le API                                   |
| `npm run dev`           | Avvia le API e le riavvia a ogni modifica      |
| `npm test`              | Esegue i test, senza bisogno del database      |
| `npm run test:coverage` | Esegue i test e mostra quanto codice è coperto |
| `npm run lint`          | Cerca errori nel codice                        |
| `npm run format`        | Sistema lo stile del codice                    |

## Rotte

### Tipologie di corso

| Metodo | Indirizzo           | Body                    | Risposta |
| ------ | ------------------- | ----------------------- | -------- |
| GET    | `/course-types`     |                         | `200`    |
| POST   | `/course-types`     | `{"name": "Economica"}` | `201`    |
| PUT    | `/course-types/:id` | `{"name": "Sociale"}`   | `200`    |
| DELETE | `/course-types/:id` |                         | `204`    |

Una tipologia usata da almeno un corso non si può cancellare: la risposta è `409`.

### Atenei

| Metodo | Indirizzo           | Body                                | Risposta |
| ------ | ------------------- | ----------------------------------- | -------- |
| GET    | `/universities`     |                                     | `200`    |
| POST   | `/universities`     | `{"name": "Università di Bologna"}` | `201`    |
| PUT    | `/universities/:id` | `{"name": "Politecnico di Milano"}` | `200`    |
| DELETE | `/universities/:id` |                                     | `204`    |

### Corsi

| Metodo | Indirizzo      | Body                                   | Risposta |
| ------ | -------------- | -------------------------------------- | -------- |
| GET    | `/courses`     |                                        | `200`    |
| POST   | `/courses`     | `{"name": "Etica", "courseTypeId": 1}` | `201`    |
| PUT    | `/courses/:id` | `{"name": "Etica", "courseTypeId": 2}` | `200`    |
| DELETE | `/courses/:id` |                                        | `204`    |

Lo stesso nome è ammesso solo in tipologie diverse.

### Associazione tra corsi e atenei

| Metodo | Indirizzo                                 | Risposta |
| ------ | ----------------------------------------- | -------- |
| PUT    | `/courses/:id/universities/:universityId` | `204`    |
| DELETE | `/courses/:id/universities/:universityId` | `204`    |

Posso ripetere la `PUT` senza creare duplicati.

### Filtri e pagine

| Parametro | Dove              | Cosa fa                                              |
| --------- | ----------------- | ---------------------------------------------------- |
| `name`    | `/courses`        | Cerca il testo in qualsiasi punto del nome del corso |
| `type`    | `/courses`        | Cerca il nome esatto della tipologia                 |
| `page`    | tutti gli elenchi | Sceglie la pagina, a partire da 1                    |
| `limit`   | tutti gli elenchi | Sceglie quanti elementi mostrare: 20, al massimo 100 |

I filtri ignorano maiuscole e accenti e si possono combinare. Per esempio, `GET /courses?name=finanza&type=economica` risponde:

```json
{
  "data": [
    {
      "id": 3,
      "name": "Finanza verde",
      "courseType": { "id": 1, "name": "Economica" },
      "universities": [
        { "id": 4, "name": "Politecnico di Milano" },
        { "id": 1, "name": "Università di Bologna" }
      ]
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
}
```

Quando creo o modifico un corso, la risposta contiene invece `courseTypeId`, come nel body inviato.

### Errori

Ogni errore ha la stessa forma:

```json
{ "error": "Corso non trovato" }
```

| Status | Quando                                                     |
| ------ | ---------------------------------------------------------- |
| `400`  | I dati, i filtri o il JSON non sono validi                 |
| `404`  | L'elemento o l'indirizzo non esiste                        |
| `409`  | Il nome esiste già oppure la tipologia è usata da un corso |
| `413`  | Il body supera i 10 KB                                     |
| `429`  | Ho superato le 100 richieste al minuto                     |
| `500`  | C'è un errore interno, senza dettagli nella risposta       |
| `503`  | Il database non è disponibile                              |

## Struttura

```text
src/
├── config/       configurazione e connessione al database
├── controllers/  controllo dei dati e scelta dello status code
├── errors/       errori delle API e traduzione di quelli di MySQL
├── middlewares/  limite di richieste e gestione degli errori
├── routes/       indirizzi e metodi HTTP
├── services/     query al database
├── utils/        calcolo delle pagine
├── validators/   controlli sui dati ricevuti
├── app.js        descrizione delle API
└── server.js     avvio e spegnimento
tests/            test automatici
migrations.sql    struttura del database
```

## Sicurezza

- Uso i prepared statement per tutti i dati ricevuti, contro la SQL injection.
- Controllo ogni dato prima di inviarlo al database.
- Collego le API con un utente MySQL dai permessi limitati.
- Tengo la password solo nel file `.env`, escluso da Git.
- Limito il numero di richieste e la dimensione del body.
- Non mostro mai i dettagli degli errori interni.

## Sviluppi futuri

- Test di integrazione su un database MySQL dedicato
- Autenticazione per le operazioni di modifica
- Documentazione interattiva con OpenAPI

## Autore

Alessandro Sambusida, progetto Node.js del Master start2impact
