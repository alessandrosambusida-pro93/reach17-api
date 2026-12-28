import { pool } from '../config/database.js';
import { toLimitAndOffset } from '../utils/pagination.js';

// Leggo una pagina di tipologie in ordine alfabetico e il totale
export async function findCourseTypes(pagination) {
  const [rows] = await pool.execute(
    'SELECT id, name FROM course_types ORDER BY name LIMIT ? OFFSET ?',
    toLimitAndOffset(pagination),
  );
  const [[{ total }]] = await pool.execute(
    'SELECT COUNT(*) AS total FROM course_types',
  );
  return { rows, total };
}

// Inserisco una tipologia e restituisco anche l'id assegnato da MySQL
export async function createCourseType(name) {
  const [result] = await pool.execute(
    'INSERT INTO course_types (name) VALUES (?)',
    [name],
  );
  return { id: result.insertId, name };
}

// Modifico una tipologia e indico se esisteva
export async function updateCourseType(id, name) {
  const [result] = await pool.execute(
    'UPDATE course_types SET name = ? WHERE id = ?',
    [name, id],
  );
  return result.affectedRows > 0;
}

// Cancello una tipologia e indico se esisteva
export async function deleteCourseType(id) {
  const [result] = await pool.execute('DELETE FROM course_types WHERE id = ?', [
    id,
  ]);
  return result.affectedRows > 0;
}
