"use client";

import { useActionState } from "react";
import { login, LoginFormState } from "@/app/actions";

export default function LoginForm() {
  const initialState: LoginFormState = { message: null };
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <form
      action={formAction}
      className="w-full max-w-md space-y-5 rounded-lg border border-gray-200 bg-white p-8 shadow-sm"
    >
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold text-gray-800">Đăng nhập</h1>
        <p className="text-sm text-gray-500">
          Vui lòng đăng nhập để truy cập Dashboard
        </p>
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="user@nextmail.com"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Mật khẩu
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Nhập mật khẩu"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div aria-live="polite" aria-atomic="true">
        {state.message && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            {state.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
