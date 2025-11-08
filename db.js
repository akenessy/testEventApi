const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "event_db",
  password: "DFNX47Dmm",
  port: 5432,
});

module.exports = pool;
