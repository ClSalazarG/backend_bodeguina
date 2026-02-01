require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { connectDB, sequelize } = require("./config/db");

// 🔴 IMPORTANTE: cargar TODOS los modelos
require("./models");

const productRoutes = require("./routes/products.routes");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/users.routes");

const app = express();

// ==================
// Middlewares
// ==================
app.use(
  cors({
    origin: [
      "http://localhost:8080", // Lovable / Frontend
      "http://localhost:5173", // Vite local
    ],
    credentials: true,
  })
);


app.use(express.json());

// ==================
// Routes
// ==================
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API E-commerce funcionando" });
});

// ==================
// Database + Server
// ==================
const startServer = async () => {
  try {
    await connectDB();

    // 🔥 AHORA Sequelize conoce TODOS los modelos
    await sequelize.sync();

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`🚀 Backend corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

startServer();
