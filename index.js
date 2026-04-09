const express = require("express");
const cors = require("cors");

const {
  getDate,
  obtenerJoyas,
  obtenerJoyasFiltro,
  obtenerJoya,
} = require("./database/queries");

const app = express();

app.use(express.json());
app.use(cors());

const prepararHATEOAS = (joyas) => {
  const results = joyas.map((joya) => {
    return {
      name: joya.nombre,
      href: `/joyas/joya/${joya.id}`,
    };
  });
  const total = joyas.length;
  const HATEOAS = {
    total,
    results,
  };
  return HATEOAS;
};

app.get("/", async (req, res) => {
  try {
    const date = await getDate();
    console.log(date);
    res.json({ date });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/joyas", async (req, res) => {
  try {
    const queryStrings = req.query;
    const joyas = await obtenerJoyas(queryStrings);
    const HATEOAS = prepararHATEOAS(joyas);
    res.json(HATEOAS);
  } catch (error) {
    console.log("Error en la consulta get", err);
    res.status(500).json({
      error: err.code,
      message: err.message,
    });
  }
});

app.get("/joyas/joya/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const joya = await obtenerJoya({ id });
    if (joya.length === 0) {
      return res.status(404).json({ error: "Joya no encontrada" });
    }
    res.json(joya);
  } catch (error) {
    res.status(500).json({
      error: error.code,
      message: error.message,
    });
  }
});

app.get("/joyas/filtro", async (req, res) => {
  try {
    const queryStrings = req.query;
    const joyas = await obtenerJoyasFiltro(queryStrings);
    const HATEOAS = prepararHATEOAS(joyas);
    res.json(HATEOAS);
  } catch (error) {
    res.status(500).json({
      error: error.code,
      message: error.message,
    });
  }
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
