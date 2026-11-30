"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h2 className="text-2xl font-bold text-gray-800">
        Đã xảy ra lỗi!
      </h2>
      <p className="max-w-md text-sm text-gray-600">
        Không thể tải dữ liệu hoặc xử lý yêu cầu. Vui lòng thử lại sau.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-2 cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
      >
        Thử lại
      </button>
    </main>
  );
}
