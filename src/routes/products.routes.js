const express = require("express");
const router = express.Router();
const { Product } = require("../models");

const { auth } = require("../middleware/auth");
const { isAdmin } = require("../middleware/isAdmin");

// ============================
// GET - público (tienda)
// ============================
router.get("/", async (req, res) => {
  try {
    const products = await Product.findAll();
    return res.json(products);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error al obtener productos" });
  }
});

// ============================
// POST - solo ADMIN
// ============================
router.post("/", auth, isAdmin, async (req, res) => {
  try {
    const { name, description, price, stock, image } = req.body;

    if (!name || !price) {
      return res
        .status(400)
        .json({ message: "name y price son requeridos" });
    }

    const product = await Product.create({
      name,
      description,
      price,
      stock,
      image,
    });

    return res.status(201).json({
      message: "Producto creado",
      product,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error al crear producto" });
  }
});

module.exports = router;
