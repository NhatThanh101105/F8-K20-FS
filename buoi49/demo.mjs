import moment from "moment";
import { formatBook } from "./format.mjs";

const sampleBook = { id: 1, title: "Dế Mèn phiêu lưu ký", author: "Tô Hoài" };

console.log(formatBook(sampleBook));
console.log("Hôm nay:", moment().format("DD/MM/YYYY"));
