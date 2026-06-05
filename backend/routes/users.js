import { Router } from "express";
import bcrypt from "bcryptjs";
import pool from "../db.js";
import { verifyToken, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

const MODULOS_VALIDOS = [
  "academica",
  "investigacion",
  "proyeccion",
  "talento",
  "estudiantes-graduados",
  "administracion",
  "tecnologia",
  "calidad",
];

router.use(verifyToken, requireAdmin);

// GET /api/users — listar todos los usuarios
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nombre, email, rol, modulo_asignado, activo, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener usuarios", error: error.message });
  }
});

// POST /api/users — crear usuario
router.post("/", async (req, res) => {
  const { nombre, email, password, rol, modulo_asignado } = req.body;

  if (!nombre || !email || !password || !rol) {
    return res.status(400).json({ message: "nombre, email, password y rol son requeridos" });
  }

  const rolesValidos = ["administrador", "coordinador", "visualizador"];
  if (!rolesValidos.includes(rol)) {
    return res.status(400).json({ message: "Rol inválido" });
  }

  if (rol === "coordinador" && (!modulo_asignado || !MODULOS_VALIDOS.includes(modulo_asignado))) {
    return res.status(400).json({ message: "Coordinador requiere un módulo válido asignado" });
  }

  try {
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "El email ya está registrado" });
    }

    const hash = await bcrypt.hash(password, 10);
    const modulo = rol === "coordinador" ? modulo_asignado : null;

    const [result] = await pool.query(
      "INSERT INTO users (nombre, email, password, rol, modulo_asignado) VALUES (?, ?, ?, ?, ?)",
      [nombre, email, hash, rol, modulo]
    );

    res.status(201).json({ id: result.insertId, nombre, email, rol, modulo_asignado: modulo });
  } catch (error) {
    res.status(500).json({ message: "Error al crear usuario", error: error.message });
  }
});

// PUT /api/users/:id — actualizar usuario
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { nombre, email, password, rol, modulo_asignado, activo } = req.body;

  const rolesValidos = ["administrador", "coordinador", "visualizador"];
  if (rol && !rolesValidos.includes(rol)) {
    return res.status(400).json({ message: "Rol inválido" });
  }

  if (rol === "coordinador" && (!modulo_asignado || !MODULOS_VALIDOS.includes(modulo_asignado))) {
    return res.status(400).json({ message: "Coordinador requiere un módulo válido asignado" });
  }

  try {
    const [existing] = await pool.query("SELECT id FROM users WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const fields = [];
    const values = [];

    if (nombre) { fields.push("nombre = ?"); values.push(nombre); }
    if (email) { fields.push("email = ?"); values.push(email); }
    if (password) {
      fields.push("password = ?");
      values.push(await bcrypt.hash(password, 10));
    }
    if (rol) {
      fields.push("rol = ?");
      values.push(rol);
      fields.push("modulo_asignado = ?");
      values.push(rol === "coordinador" ? modulo_asignado : null);
    }
    if (activo !== undefined) { fields.push("activo = ?"); values.push(activo); }

    if (fields.length === 0) {
      return res.status(400).json({ message: "No hay campos para actualizar" });
    }

    values.push(id);
    await pool.query(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);

    res.json({ message: "Usuario actualizado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar usuario", error: error.message });
  }
});

// DELETE /api/users/:id — eliminar usuario
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ message: "No puedes eliminar tu propio usuario" });
  }

  try {
    const [result] = await pool.query("DELETE FROM users WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json({ message: "Usuario eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar usuario", error: error.message });
  }
});

export default router;
