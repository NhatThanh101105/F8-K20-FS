import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h2 className="text-2xl font-bold text-gray-800">
        Không tìm thấy hóa đơn
      </h2>
      <p className="text-sm text-gray-600">
        Hóa đơn bạn đang tìm không tồn tại hoặc đã bị xóa.
      </p>
      <Link
        href="/dashboard/invoices"
        className="mt-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
      >
        Quay lại danh sách hóa đơn
      </Link>
    </main>
  );
}
