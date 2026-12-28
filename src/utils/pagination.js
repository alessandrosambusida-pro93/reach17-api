// Calcolo quanti elementi leggere e quanti saltarne, come testo per MySQL
export function toLimitAndOffset({ page, limit }) {
  const offset = (page - 1) * limit;
  return [String(limit), String(offset)];
}

// Preparo la risposta: gli elementi della pagina e i dati per scorrere le altre
export function toPage({ rows, total }, { page, limit }) {
  return {
    data: rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
