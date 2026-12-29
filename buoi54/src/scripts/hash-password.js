import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;
const SAMPLE_PASSWORD = 'MatKhauMau@123';
const WRONG_PASSWORD = 'MatKhauSai@456';

async function main() {
  const hash1 = await bcrypt.hash(SAMPLE_PASSWORD, SALT_ROUNDS);
  const hash2 = await bcrypt.hash(SAMPLE_PASSWORD, SALT_ROUNDS);

  console.log('Hash 1:', hash1);
  console.log('Hash 2:', hash2);
  console.log('Hai mã băm khác nhau:', hash1 !== hash2);

  const isCorrectMatch = await bcrypt.compare(SAMPLE_PASSWORD, hash1);
  const isWrongMatch = await bcrypt.compare(WRONG_PASSWORD, hash1);

  console.log('So sánh mật khẩu đúng:', isCorrectMatch);
  console.log('So sánh mật khẩu sai:', isWrongMatch);
}

main().catch((error) => {
  console.error('Lỗi khi chạy script bcrypt:', error);
  process.exitCode = 1;
});
