const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { auth } = require("../middleware/auth");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

// --- RUTA DE REGISTRO CON LOGS ---
router.post("/register", async (req, res) => {
  console.log("🔵 [DEBUG] Intento de registro iniciado");
  
  try {
    const { name, email, password } = req.body;
    console.log("📦 [DEBUG] Datos recibidos:", { name, email, password });

    if (!name || !email || !password) {
      console.log("❌ [DEBUG] Faltan datos");
      return res.status(400).json({ message: "name, email y password son requeridos." });
    }

    // Verificar si existe
    const exists = await User.findOne({ where: { email } });
    if (exists) {
      console.log("⚠️ [DEBUG] El usuario ya existe en la BD");
      return res.status(409).json({ message: "Email ya registrado." });
    }

    // Hashear password
    const password_hash = await bcrypt.hash(password, 10);

    // Crear usuario
    console.log("💾 [DEBUG] Intentando guardar en MySQL...");
    const user = await User.create({
      name,
      email,
      password_hash,
      role: "user"
    });
    
    console.log(`✅ [DEBUG] ¡Usuario guardado exitosamente! ID: ${user.id}`);

    const token = signToken(user);
    return res.status(201).json({
      message: "Usuario registrado.",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });

  } catch (err) {
    console.error("🔥 [ERROR CRÍTICO] Error al guardar usuario:", err);
    return res.status(500).json({ message: "Error registrando usuario.", error: err.message });
  }
});

// --- RUTA DE LOGIN ---
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "email y password son requeridos." });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: "Credenciales inválidas." });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: "Credenciales inválidas." });

    const token = signToken(user);
    return res.json({
      message: "Login OK.",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error("Error en login:", err);
    return res.status(500).json({ message: "Error en login.", error: err.message });
  }
});

// --- RUTA ME ---
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "name", "email", "role", "createdAt", "updatedAt"]
    });
    if (!user) return res.status(404).json({ message: "Usuario no encontrado." });
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ message: "Error obteniendo usuario.", error: err.message });
  }
});

module.exports = router;