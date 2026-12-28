import { pool } from '../config/database.js';

// Leggo tutti gli atenei in ordine alfabetico
export async function findUniversities() {
  const [rows] = await pool.execute(
    'SELECT id, name FROM universities ORDER BY name',
  );
  return rows;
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
