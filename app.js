const express = require("express");
const bodyParser = require("body-parser");
const pool = require("./db");

const app = express();
app.use(bodyParser.json());

app.post("/api/events", async (req, res) => {
  const { name, total_seats } = req.body;

  if (!name || !total_seats) {
    return res
      .status(400)
      .json({ error: "Необходимо указать name и total_seats" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO events (name, total_seats) VALUES ($1, $2) RETURNING *",
      [name, total_seats]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Ошибка создания события:", err);
    res.status(500).json({ error: "Внутренняя ошибка сервера" });
  }
});

app.post("/api/bookings/reserve", async (req, res) => {
  const { event_id, user_id } = req.body;

  try {
    const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
      event_id,
    ]);
    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: "Событие не найдено" });
    }
    const event = eventResult.rows[0];

    const bookedResult = await pool.query(
      "SELECT COUNT(*) FROM bookings WHERE event_id = $1",
      [event_id]
    );
    const bookedCount = parseInt(bookedResult.rows[0].count);
    if (bookedCount >= event.total_seats) {
      return res.status(400).json({ error: "Свободных мест нет" });
    }
    const insertQuery =
      "INSERT INTO bookings (event_id, user_id) VALUES ($1, $2) RETURNING *";
    const newBooking = await pool.query(insertQuery, [event_id, user_id]);

    res.json(newBooking.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(400)
        .json({ error: "Пользователь уже забронировал это событие" });
    }
    console.error(err);
    res.status(500).json({ error: "Внутренняя ошибка сервера" });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});
