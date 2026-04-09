const { pool } = require("./connection");
const format = require("pg-format");

const getDate = async () => {
  const result = await pool.query("SELECT NOW()");
  return result.rows[0].now;
};

const obtenerJoyas = async ({ limit, page, order_by }) => {
  if (!limit && !page && !order_by) {
    const { rows } = await pool.query("SELECT * FROM inventario");
    return rows;
  }

  const pageNumber = Number(page) >= 1 ? Number(page) : 1;
  const limitNumber = Number(limit) >= 1 ? Number(limit) : 10;
  const offset = (pageNumber - 1) * limitNumber;

  const [campo, direccion] = order_by.split("_");

  const formattedQuery = format(
    "SELECT * FROM inventario order by %s %s LIMIT %s OFFSET %s",
    campo,
    direccion,
    limitNumber,
    offset,
  );

  const { rows: joyas } = await pool.query(formattedQuery);
  return joyas;
};

const obtenerJoya = async ({ id }) => {
  const { rows: joya } = await pool.query(
    "SELECT * FROM inventario WHERE id = $1",
    [id],
  );
  return joya[0];
};

const obtenerJoyasFiltro = async ({
  precio_max,
  precio_min,
  categoria,
  color,
  metal,
}) => {
  let filtros = [];
  if (precio_max) filtros.push(`precio <= ${precio_max}`);
  if (precio_min) filtros.push(`precio >= ${precio_min}`);
  if (categoria) filtros.push(`categoria = '${categoria}'`);
  if (color) filtros.push(`color = '${color}'`);
  if (metal) filtros.push(`metal = '${metal}'`);

  let consulta = "SELECT * FROM inventario";
  if (filtros.length > 0) {
    consulta += " WHERE " + filtros.join(" AND ");
  }

  const { rows: joyas } = await pool.query(consulta);
  return joyas;
};

module.exports = {
  getDate,
  obtenerJoyas,
  obtenerJoyasFiltro,
  obtenerJoya,
};
