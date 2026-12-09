import express from "express";

const app = express();
const PORT = 3000;

const movies = [
  { id: 1, title: "Mắt Biếc", year: 2019 },
  { id: 2, title: "Bố Già", year: 2021 },
  { id: 3, title: "Mai", year: 2024 },
];

let nextId = 4;

/**
 * Validate movie payload for POST and PUT requests.
 * @param {unknown} body
 * @returns {{ valid: true, title: string, year: number } | { valid: false, message: string }}
 */
function validateMoviePayload(body) {
  if (!body || typeof body !== "object") {
    return { valid: false, message: "Thiếu dữ liệu phim (title, year)" };
  }

  const { title, year } = body;

  if (typeof title !== "string" || title.trim().length === 0) {
    return { valid: false, message: "title phải là chuỗi khác rỗng" };
  }

  if (!Number.isInteger(year) || year < 1888) {
    return { valid: false, message: "year phải là số nguyên từ 1888 trở lên" };
  }

  return { valid: true, title: title.trim(), year };
}

/**
 * Find a movie by route id parameter.
 * @param {string} rawId
 * @returns {number} Index in movies array, or -1 if invalid/not found
 */
function findMovieIndex(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return -1;
  }
  return movies.findIndex((movie) => movie.id === id);
}

app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

app.get("/", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Kho phim</title>
</head>
<body>
  <h1>Kho phim</h1>
</body>
</html>`);
});

app.get("/movies", (req, res) => {
  const { title } = req.query;

  if (typeof title === "string" && title.trim().length > 0) {
    const keyword = title.trim().toLowerCase();
    const filtered = movies.filter((movie) =>
      movie.title.toLowerCase().includes(keyword)
    );
    return res.status(200).json(filtered);
  }

  return res.status(200).json(movies);
});

app.get("/movies/:id", (req, res) => {
  const index = findMovieIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy phim" });
  }
  return res.status(200).json(movies[index]);
});

app.post("/movies", (req, res) => {
  const result = validateMoviePayload(req.body);
  if (!result.valid) {
    return res.status(400).json({ message: result.message });
  }

  const newMovie = {
    id: nextId++,
    title: result.title,
    year: result.year,
  };
  movies.push(newMovie);

  return res.status(201).json(newMovie);
});

app.put("/movies/:id", (req, res) => {
  const index = findMovieIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy phim" });
  }

  const result = validateMoviePayload(req.body);
  if (!result.valid) {
    return res.status(400).json({ message: result.message });
  }

  movies[index] = {
    ...movies[index],
    title: result.title,
    year: result.year,
  };

  return res.status(200).json(movies[index]);
});

app.delete("/movies/:id", (req, res) => {
  const index = findMovieIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy phim" });
  }

  movies.splice(index, 1);
  return res.status(204).send();
});

app.get("/boom", async () => {
  throw new Error("Boom! Lỗi thử nghiệm từ /boom");
});

app.use((req, res) => {
  res.status(404).json({ message: "Không tìm thấy đường dẫn" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Dữ liệu JSON không hợp lệ" });
  }

  console.error(err);
  return res.status(500).json({ message: "Lỗi server" });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
