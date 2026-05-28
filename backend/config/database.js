const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

let sequelize;

if (process.env.DATABASE_URL) {
  // Production / External Database (Postgres, MySQL, etc.)
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres', // default to postgres if URL is provided
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });
  console.log('Connected to External Database via DATABASE_URL');
} else {
  // Local Development: Zero-config SQLite DB
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '..', 'database.sqlite'),
    logging: false
  });
  console.log(`Using Local SQLite Database at: ${path.join(__dirname, '..', 'database.sqlite')}`);
}

module.exports = sequelize;
