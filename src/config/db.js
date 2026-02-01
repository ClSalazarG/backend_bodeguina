const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME, // 'ecommerce'
  process.env.DB_USER, // 'root'
  process.env.DB_PASS, // ''
  {
    host: process.env.DB_HOST, // 'localhost'
    dialect: 'mysql',
    port: process.env.DB_PORT, // 3306
    logging: false, // Ponlo en true si quieres ver las consultas SQL en consola
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a MySQL exitosa');
    // Sincroniza los modelos (crea tablas si no existen)
    // Usar { force: true } BORRARÁ los datos al reiniciar. Usa { alter: true } para desarrollo.
    await sequelize.sync({ alter: true }); 
    console.log('✅ Modelos sincronizados');
  } catch (error) {
    console.error('❌ Error conectando a la base de datos:', error);
  }
};

module.exports = { sequelize, connectDB };