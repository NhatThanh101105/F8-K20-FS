const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const PORT = process.env.PORT || 3000;
const BOOKS_PATH = path.join(__dirname, "data", "books.json");

function sendResponse(res, statusCode, contentType, body) {
  res.writeHead(statusCode, { "Content-Type": contentType });
  res.end(body);
}

function sendJson(res, statusCode, data) {
  sendResponse(res, statusCode, "application/json; charset=utf-8", JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const { pathname, searchParams } = requestUrl;

  if (req.method !== "GET") {
    return sendJson(res, 404, { error: "Not Found" });
  }

  if (pathname === "/") {
    const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>Tủ sách</title>
</head>
<body>
  <h1>Tủ sách</h1>
  <p>Ứng dụng quản lý tủ sách bằng Node.js thuần.</p>
</body>
</html>`;
    return sendResponse(res, 200, "text/html; charset=utf-8", html);
  }

  if (pathname === "/books") {
    try {
      const raw = await fs.readFile(BOOKS_PATH, "utf8");
      const books = JSON.parse(raw);
      const keyword = searchParams.get("keyword");

      if (keyword) {
        const normalizedKeyword = keyword.toLowerCase();
        const filtered = books.filter((book) =>
          book.title.toLowerCase().includes(normalizedKeyword)
        );
        return sendJson(res, 200, filtered);
      }

      return sendJson(res, 200, books);
    } catch (err) {
      return sendJson(res, 500, { error: err.code || "Internal Server Error" });
    }
  }

  if (pathname === "/client") {
    const clientHeader = req.headers["x-client"];
    const client = clientHeader !== undefined ? clientHeader : null;
    return sendJson(res, 200, { client });
  }

  return sendJson(res, 404, { error: "Not Found" });
});

server.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
