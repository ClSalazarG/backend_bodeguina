require("dotenv").config();
const bcrypt = require("bcryptjs");

// IMPORTS CORRECTOS
const { sequelize } = require("./src/config/db");
const Product = require("./src/models/Product");
const User = require("./src/models/User");


async function seed() {
  try {
    await sequelize.authenticate();
    console.log("✅ Conectado a la base de datos");

    // =========================
    // 👑 SEED ADMIN
    // =========================
    const adminEmail = process.env.ADMIN_EMAIL;

    if (process.env.SEED_ADMIN === "true") {
      const adminExists = await User.findOne({
        where: { email: adminEmail },
      });

      if (!adminExists) {
        const password_hash = await bcrypt.hash(
          process.env.ADMIN_PASSWORD,
          10
        );

        await User.create({
          name: process.env.ADMIN_NAME || "Admin",
          email: adminEmail,
          password_hash,
          role: "admin",
        });

        console.log("👑 Usuario ADMIN creado correctamente");
      } else {
        console.log("✔ Usuario ADMIN ya existe, no se crea nuevamente");
      }
    }

    // =========================
    // 📦 SEED PRODUCTS
    // =========================
    const productCount = await Product.count();

    if (productCount === 0) {
      await Product.bulkCreate([
        {
          name: "Figura Goku Super Saiyan",
          description:
            "Figura coleccionable de Goku en modo Super Saiyan (Dragon Ball Z)",
          price: 24990,
          stock: 10,
          image: "https://i.imgur.com/goku.png",
        },
        {
          name: "Figura Naruto Uzumaki",
          description: "Figura de Naruto con Rasengan",
          price: 22990,
          stock: 8,
          image: "https://i.imgur.com/naruto.png",
        },
        {
          name: "Figura Luffy Gear 5",
          description:
            "Figura de Monkey D. Luffy en Gear 5 (One Piece)",
          price: 29990,
          stock: 5,
          image: "https://i.imgur.com/luffy.png",
        },
        {
          name: "Figura Ichigo Kurosaki",
          description:
            "Figura de Ichigo en modo Bankai (Bleach)",
          price: 25990,
          stock: 7,
          image: "https://i.imgur.com/ichigo.png",
        },
        {
          name: "Llaveros Anime (Pack)",
          description: "Pack de llaveros de anime variados",
          price: 9990,
          stock: 20,
          image: "https://i.imgur.com/llavero.png",
        },
        {
          name: "Polera Attack on Titan",
          description: "Polera oficial Shingeki no Kyojin",
          price: 17990,
          stock: 12,
          image: "https://i.imgur.com/aot.png",
        },
      ]);

      console.log("🌱 Productos de anime cargados correctamente");
    } else {
      console.log("✔ Productos ya existen, no se cargan nuevamente");
    }

    process.exit();
  } catch (error) {
    console.error("❌ Error ejecutando seed:", error);
    process.exit(1);
  }
}

seed();
