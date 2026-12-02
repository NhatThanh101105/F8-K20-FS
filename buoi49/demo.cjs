const moment = require("moment");
const { formatBook } = require("./format.cjs");

const sampleBook = { id: 1, title: "Dế Mèn phiêu lưu ký", author: "Tô Hoài" };

console.log(formatBook(sampleBook));
console.log("Hôm nay:", moment().format("DD/MM/YYYY"));
