import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import usersRoutes from "./routes/users.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const administracionPath = path.join(__dirname, "data", "Administracion.json");
const estudiantesGraduadosPath = path.join(__dirname, "data", "EstudiantesGraduados.json");
const tecnologiaPath = path.join(__dirname, "data", "Tecnologia.json");
const calidadPath = path.join(__dirname, "data", "Calidad.json");
const talentoPath = path.join(__dirname, "data", "Talento.json");
const proyeccionPath = path.join(__dirname, "data", "Proyeccion.json");
const investigacionPath = path.join(__dirname, "data", "Investigacion.json");
const academicaPath = path.join(__dirname, "data", "Academica.json");

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.options("*", cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);

/* =========================
 * ADMINISTRACIÓN
 * ========================= */
app.get("/api/administracion", (req, res) => {
  try {
    console.log("Buscando archivo en:", administracionPath);

    if (!fs.existsSync(administracionPath)) {
      return res.status(404).json({
        message: "No se encontró el archivo Administracion.json",
        path: administracionPath,
      });
    }

    const raw = fs.readFileSync(administracionPath, "utf8");
    const data = JSON.parse(raw);

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error al leer el archivo JSON",
      error: error.message,
    });
  }
});

app.post("/api/administracion", (req, res) => {
  try {
    const newData = req.body;

    if (!newData || typeof newData !== "object") {
      return res.status(400).json({
        message: "El cuerpo de la petición no contiene un JSON válido",
      });
    }

    fs.mkdirSync(path.dirname(administracionPath), { recursive: true });
    fs.writeFileSync(administracionPath, JSON.stringify(newData, null, 2), "utf8");

    res.json({
      ok: true,
      message: "Archivo Administracion.json actualizado correctamente",
      path: administracionPath,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al guardar el archivo JSON",
      error: error.message,
    });
  }
});

/* =========================
 * ESTUDIANTES Y GRADUADOS
 * ========================= */
app.get("/api/estudiantes-graduados", (req, res) => {
  try {
    console.log("Buscando archivo en:", estudiantesGraduadosPath);

    if (!fs.existsSync(estudiantesGraduadosPath)) {
      return res.status(404).json({
        message: "No se encontró el archivo EstudiantesGraduados.json",
        path: estudiantesGraduadosPath,
      });
    }

    const raw = fs.readFileSync(estudiantesGraduadosPath, "utf8");
    const data = JSON.parse(raw);

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error al leer el archivo JSON",
      error: error.message,
    });
  }
});

app.post("/api/estudiantes-graduados", (req, res) => {
  try {
    const newData = req.body;

    if (!newData || typeof newData !== "object") {
      return res.status(400).json({
        message: "El cuerpo de la petición no contiene un JSON válido",
      });
    }

    fs.mkdirSync(path.dirname(estudiantesGraduadosPath), { recursive: true });
    fs.writeFileSync(
      estudiantesGraduadosPath,
      JSON.stringify(newData, null, 2),
      "utf8"
    );

    res.json({
      ok: true,
      message: "Archivo EstudiantesGraduados.json actualizado correctamente",
      path: estudiantesGraduadosPath,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al guardar el archivo JSON",
      error: error.message,
    });
  }
});

/* =========================
 * TECNOLOGÍA
 * ========================= */
app.get("/api/tecnologia", (req, res) => {
  try {
    console.log("Buscando archivo en:", tecnologiaPath);

    if (!fs.existsSync(tecnologiaPath)) {
      return res.status(404).json({
        message: "No se encontró el archivo Tecnologia.json",
        path: tecnologiaPath,
      });
    }

    const raw = fs.readFileSync(tecnologiaPath, "utf8");
    const data = JSON.parse(raw);

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error al leer el archivo JSON",
      error: error.message,
    });
  }
});

app.post("/api/tecnologia", (req, res) => {
  try {
    const newData = req.body;

    if (!newData || typeof newData !== "object") {
      return res.status(400).json({
        message: "El cuerpo de la petición no contiene un JSON válido",
      });
    }

    fs.mkdirSync(path.dirname(tecnologiaPath), { recursive: true });
    fs.writeFileSync(
      tecnologiaPath,
      JSON.stringify(newData, null, 2),
      "utf8"
    );

    res.json({
      ok: true,
      message: "Archivo Tecnologia.json actualizado correctamente",
      path: tecnologiaPath,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al guardar el archivo JSON",
      error: error.message,
    });
  }
});

/* =========================
 * CALIDAD
 * ========================= */
app.get("/api/calidad", (req, res) => {
  try {
    console.log("Buscando archivo en:", calidadPath);

    if (!fs.existsSync(calidadPath)) {
      return res.status(404).json({
        message: "No se encontró el archivo Calidad.json",
        path: calidadPath,
      });
    }

    const raw = fs.readFileSync(calidadPath, "utf8");
    const data = JSON.parse(raw);

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error al leer el archivo JSON",
      error: error.message,
    });
  }
});

app.post("/api/calidad", (req, res) => {
  try {
    const newData = req.body;

    if (!newData || typeof newData !== "object") {
      return res.status(400).json({
        message: "El cuerpo de la petición no contiene un JSON válido",
      });
    }

    fs.mkdirSync(path.dirname(calidadPath), { recursive: true });
    fs.writeFileSync(
      calidadPath,
      JSON.stringify(newData, null, 2),
      "utf8"
    );

    res.json({
      ok: true,
      message: "Archivo Calidad.json actualizado correctamente",
      path: calidadPath,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al guardar el archivo JSON",
      error: error.message,
    });
  }
});

/* =========================
 * TALENTO
 * ========================= */
app.get("/api/talento", (req, res) => {
  try {
    console.log("Buscando archivo en:", talentoPath);

    if (!fs.existsSync(talentoPath)) {
      return res.status(404).json({
        message: "No se encontró el archivo Talento.json",
        path: talentoPath,
      });
    }

    const raw = fs.readFileSync(talentoPath, "utf8");
    const data = JSON.parse(raw);

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error al leer el archivo JSON",
      error: error.message,
    });
  }
});

app.post("/api/talento", (req, res) => {
  try {
    const newData = req.body;

    if (!newData || typeof newData !== "object") {
      return res.status(400).json({
        message: "El cuerpo de la petición no contiene un JSON válido",
      });
    }

    fs.mkdirSync(path.dirname(talentoPath), { recursive: true });
    fs.writeFileSync(
      talentoPath,
      JSON.stringify(newData, null, 2),
      "utf8"
    );

    res.json({
      ok: true,
      message: "Archivo Talento.json actualizado correctamente",
      path: talentoPath,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al guardar el archivo JSON",
      error: error.message,
    });
  }
});


/* =========================
 * PROYECCION
 * ========================= */
app.get("/api/proyeccion", (req, res) => {
  try {
    console.log("Buscando archivo en:", proyeccionPath);

    if (!fs.existsSync(proyeccionPath)) {
      return res.status(404).json({
        message: "No se encontró el archivo Proyeccion.json",
        path: proyeccionPath,
      });
    }

    const raw = fs.readFileSync(proyeccionPath, "utf8");
    const data = JSON.parse(raw);

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error al leer el archivo JSON",
      error: error.message,
    });
  }
});

app.post("/api/proyeccion", (req, res) => {
  try {
    const newData = req.body;

    if (!newData || typeof newData !== "object") {
      return res.status(400).json({
        message: "El cuerpo de la petición no contiene un JSON válido",
      });
    }

    fs.mkdirSync(path.dirname(proyeccionPath), { recursive: true });
    fs.writeFileSync(
      proyeccionPath,
      JSON.stringify(newData, null, 2),
      "utf8"
    );

    res.json({
      ok: true,
      message: "Archivo Proyeccion.json actualizado correctamente",
      path: proyeccionPath,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al guardar el archivo JSON",
      error: error.message,
    });
  }
});

/* =========================
 * INVESTIGACION
 * ========================= */
app.get("/api/investigacion", (req, res) => {
  try {
    console.log("Buscando archivo en:", investigacionPath);

    if (!fs.existsSync(investigacionPath)) {
      return res.status(404).json({
        message: "No se encontró el archivo Investigacion.json",
        path: investigacionPath,
      });
    }

    const raw = fs.readFileSync(investigacionPath, "utf8");
    const data = JSON.parse(raw);

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error al leer el archivo JSON",
      error: error.message,
    });
  }
});

app.post("/api/investigacion", (req, res) => {
  try {
    const newData = req.body;

    if (!newData || typeof newData !== "object") {
      return res.status(400).json({
        message: "El cuerpo de la petición no contiene un JSON válido",
      });
    }

    fs.mkdirSync(path.dirname(investigacionPath), { recursive: true });
    fs.writeFileSync(
      investigacionPath,
      JSON.stringify(newData, null, 2),
      "utf8"
    );

    res.json({
      ok: true,
      message: "Archivo Investigacion.json actualizado correctamente",
      path: investigacionPath,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al guardar el archivo JSON",
      error: error.message,
    });
  }
});

/* =========================
 * ACADEMICA
 * ========================= */
app.get("/api/academica", (req, res) => {
  try {
    console.log("Buscando archivo en:", academicaPath);

    if (!fs.existsSync(academicaPath)) {
      return res.status(404).json({
        message: "No se encontró el archivo Academica.json",
        path: academicaPath,
      });
    }

    const raw = fs.readFileSync(academicaPath, "utf8");
    const data = JSON.parse(raw);

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error al leer el archivo JSON",
      error: error.message,
    });
  }
});

app.post("/api/academica", (req, res) => {
  try {
    const newData = req.body;

    if (!newData || typeof newData !== "object") {
      return res.status(400).json({
        message: "El cuerpo de la petición no contiene un JSON válido",
      });
    }

    fs.mkdirSync(path.dirname(academicaPath), { recursive: true });
    fs.writeFileSync(
      academicaPath,
      JSON.stringify(newData, null, 2),
      "utf8"
    );

    res.json({
      ok: true,
      message: "Archivo Academica.json actualizado correctamente",
      path: academicaPath,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al guardar el archivo JSON",
      error: error.message,
    });
  }
});

// Servir frontend compilado
const frontendDist = path.join(__dirname, "../frontend/dist");
app.use(express.static(frontendDist));
app.get("*", (req, res) => {
  if (!req.path.startsWith("/api")) {
    res.sendFile(path.join(frontendDist, "index.html"));
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor backend ejecutándose en http://0.0.0.0:${PORT} (accesible en toda la red)`);
  console.log("Ruta JSON administración:", administracionPath);
  console.log("Ruta JSON estudiantes y graduados:", estudiantesGraduadosPath);
  console.log("Ruta JSON tecnología:", tecnologiaPath);
  console.log("Ruta JSON calidad:", calidadPath);
  console.log("Ruta JSON talento:", talentoPath);
  console.log("Ruta JSON proyección:", proyeccionPath);
  console.log("Ruta JSON investigacion:", investigacionPath);
  console.log("Ruta JSON academica:", academicaPath);
});