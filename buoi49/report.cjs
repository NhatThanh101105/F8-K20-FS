const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const { formatBook } = require("./format.cjs");

async function main() {
  const dataPath = path.join(__dirname, "data", "books.json");

  let rawData;
  try {
    rawData = await fs.readFile(dataPath, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") {
      console.error("ENOENT");
      process.exitCode = 1;
      return;
    }
    console.error(err.code || err.message);
    process.exitCode = 1;
    return;
  }

  const books = JSON.parse(rawData);
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "books-report-"));
  const reportPath = path.join(tempDir, "report.txt");

  const lines = books.map((book) => formatBook(book)).join("\n") + "\n";
  await fs.writeFile(reportPath, lines, "utf8");

  const osLine = `Hệ điều hành: ${os.type()} ${os.release()} (${os.platform()})\n`;
  await fs.appendFile(reportPath, osLine, "utf8");

  const content = await fs.readFile(reportPath, "utf8");
  console.log(content.trimEnd());
}

main();
