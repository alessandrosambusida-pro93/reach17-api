import { pool } from '../config/database.js';
import { toLimitAndOffset } from '../utils/pagination.js';

// Leggo una pagina di atenei in ordine alfabetico e il totale
export async function findUniversities(pagination) {
  const [rows] = await pool.execute(
    'SELECT id, name FROM universities ORDER BY name LIMIT ? OFFSET ?',
    toLimitAndOffset(pagination),
  );
  const [[{ total }]] = await pool.execute(
    'SELECT COUNT(*) AS total FROM universities',
  );
  return { rows, total };
}

// Inserisco un ateneo e restituisco anche l'id assegnato da MySQL
export async function createUniversity(name) {
  const [result] = await pool.execute(
    'INSERT INTO universities (name) VALUES (?)',
    [name],
  );
  return { id: result.insertId, name };
}

// Modifico un ateneo e indico se esisteva
export async function updateUniversity(id, name) {
  const [result] = await pool.execute(
    'UPDATE universities SET name = ? WHERE id = ?',
    [name, id],
  );
  return result.affectedRows > 0;
}

// Cancello un ateneo e indico se esisteva: MySQL elimina anche i suoi collegamenti
export async function deleteUniversity(id) {
  const [result] = await pool.execute('DELETE FROM universities WHERE id = ?', [
    id,
  ]);
  return result.affectedRows > 0;
}
