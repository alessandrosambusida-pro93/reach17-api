import { pool } from '../config/database.js';
import { isMissingReferenceError } from '../errors/databaseErrors.js';
import { toLimitAndOffset } from '../utils/pagination.js';

// Trasformo una riga del database nel formato che mostro all'esterno
function toCourse(row) {
  return {
    id: row.id,
    name: row.name,
    courseType: { id: row.courseTypeId, name: row.courseTypeName },
    // Mostro un elenco vuoto se il corso non ha ancora atenei
    universities: row.universities ?? [],
  };
}

// Tratto %, _ e \ come testo normale, perché in LIKE hanno un significato speciale
function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

// Preparo solo i filtri richiesti: i valori restano separati dalla query
function buildFilters({ name, type }) {
  const conditions = [];
  const values = [];

  if (name) {
    // Cerco il testo in qualsiasi punto del nome
    conditions.push('c.name LIKE ?');
    values.push(`%${escapeLike(name)}%`);
  }
  if (type) {
    conditions.push('t.name = ?');
    values.push(type);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { where, values };
}

// Leggo una pagina di corsi con tipologia e atenei, e il totale dei risultati
export async function findCourses(filters, pagination) {
  const { where, values } = buildFilters(filters);

  const [rows] = await pool.execute(
    `SELECT c.id, c.name, t.id AS courseTypeId, t.name AS courseTypeName,
       (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', u.id, 'name', u.name))
        FROM course_universities AS cu
        JOIN universities AS u ON u.id = cu.university_id
        WHERE cu.course_id = c.id) AS universities
     FROM courses AS c
     JOIN course_types AS t ON t.id = c.course_type_id
     ${where}
     ORDER BY c.name, c.id
     LIMIT ? OFFSET ?`,
    [...values, ...toLimitAndOffset(pagination)],
  );
  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM courses AS c
     JOIN course_types AS t ON t.id = c.course_type_id
     ${where}`,
    values,
  );
  return { rows: rows.map(toCourse), total };
}

// Inserisco un corso e restituisco anche l'id assegnato da MySQL
export async function createCourse({ name, courseTypeId }) {
  const [result] = await pool.execute(
    'INSERT INTO courses (name, course_type_id) VALUES (?, ?)',
    [name, courseTypeId],
  );
  return { id: result.insertId, name, courseTypeId };
}

// Modifico nome e tipologia di un corso e indico se esisteva
export async function updateCourse(id, { name, courseTypeId }) {
  const [result] = await pool.execute(
    'UPDATE courses SET name = ?, course_type_id = ? WHERE id = ?',
    [name, courseTypeId, id],
  );
  return result.affectedRows > 0;
}

// Cancello un corso e indico se esisteva: MySQL elimina anche i suoi collegamenti
export async function deleteCourse(id) {
  const [result] = await pool.execute('DELETE FROM courses WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

// Associo un corso a un ateneo e indico se esistono entrambi
export async function addUniversityToCourse(courseId, universityId) {
  try {
    // Se l'associazione c'è già, la lascio com'è invece di generare un errore
    await pool.execute(
      `INSERT INTO course_universities (course_id, university_id)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE course_id = course_id`,
      [courseId, universityId],
    );
    return true;
  } catch (error) {
    if (isMissingReferenceError(error)) {
      return false;
    }
    throw error;
  }
}

// Tolgo un corso da un ateneo e indico se erano associati
export async function removeUniversityFromCourse(courseId, universityId) {
  const [result] = await pool.execute(
    'DELETE FROM course_universities WHERE course_id = ? AND university_id = ?',
    [courseId, universityId],
  );
  return result.affectedRows > 0;
}
