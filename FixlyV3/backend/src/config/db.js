const mysql = require("mysql2/promise");
require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});
const env = process.env;
module.exports = mysql.createPool({
  socketPath: env.DB_SOCKET || undefined,
  host: env.DB_HOST,
  port: Number(env.DB_PORT),
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 8,
  queueLimit: 40,
  dateStrings: true,
  connectTimeout: 4000,
  charset: "utf8mb4",
});
