import { pool } from '../config/database.js';

import { isMissingReferenceError } from '../errors/databaseErrors.js';

// Trasformo una riga del database nel formato che mostro all'esterno
function toCourse(row) {
  return {
    id: row.id,
    name: row.name,
    courseType: { id: row.courseTypeId, name: row.courseTypeName },
  };
}

// Leggo i corsi insieme al nome della loro tipologia
export async function findCourses() {
  const [rows] = await pool.execute(
    `SELECT c.id, c.name, t.id AS courseTypeId, t.name AS courseTypeName
     FROM courses AS c
     JOIN course_types AS t ON t.id = c.course_type_id
     ORDER BY c.name, c.id`,
  );
  return rows.map(toCourse);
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
