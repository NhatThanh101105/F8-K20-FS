/**
 * Format a book object into "<title> - <author>".
 * @param {{ title: string, author: string }} book
 * @returns {string}
 */
function formatBook(book) {
  return `${book.title} - ${book.author}`;
}

module.exports = { formatBook };
