"use client";

import Link from "next/link";
import { useActionState } from "react";
import { InvoiceFormState } from "@/app/actions";
import { Customer, InvoiceForm as InvoiceFormData } from "@/app/data";

interface InvoiceFormProps {
  customers: Customer[];
  action: (
    prevState: InvoiceFormState,
    formData: FormData
  ) => Promise<InvoiceFormState>;
  invoice?: InvoiceFormData;
  submitLabel: string;
}

export default function InvoiceForm({
  customers,
  action,
  invoice,
  submitLabel,
}: InvoiceFormProps) {
  const initialState: InvoiceFormState = { message: null, errors: {} };
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      noValidate
      className="max-w-lg space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
    >
      <div>
        <label
          htmlFor="customerId"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Khách hàng
        </label>
        <select
          id="customerId"
          name="customerId"
          defaultValue={invoice?.customer_id ?? ""}
          aria-describedby="customer-error"
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="" disabled>
            -- Chọn khách hàng --
          </option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
        <div id="customer-error" aria-live="polite" aria-atomic="true">
          {state.errors?.customerId?.map((error) => (
            <p className="mt-1.5 text-sm text-red-600" key={error}>
              {error}
            </p>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="amount"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Số tiền (VNĐ)
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          step="1"
          defaultValue={invoice?.amount ?? ""}
          placeholder="Nhập số tiền (ví dụ: 150000)"
          aria-describedby="amount-error"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <div id="amount-error" aria-live="polite" aria-atomic="true">
          {state.errors?.amount?.map((error) => (
            <p className="mt-1.5 text-sm text-red-600" key={error}>
              {error}
            </p>
          ))}
        </div>
      </div>

      <fieldset aria-describedby="status-error">
        <legend className="mb-1.5 block text-sm font-medium text-gray-700">
          Trạng thái
        </legend>
        <div className="flex items-center gap-6 rounded-md border border-gray-200 bg-gray-50 px-4 py-3">
          <label
            htmlFor="status-pending"
            className="flex cursor-pointer items-center gap-2 text-sm text-gray-800"
          >
            <input
              id="status-pending"
              type="radio"
              name="status"
              value="pending"
              defaultChecked={invoice ? invoice.status === "pending" : true}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="inline-block rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
              pending
            </span>
          </label>
          <label
            htmlFor="status-paid"
            className="flex cursor-pointer items-center gap-2 text-sm text-gray-800"
          >
            <input
              id="status-paid"
              type="radio"
              name="status"
              value="paid"
              defaultChecked={invoice?.status === "paid"}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="inline-block rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
              paid
            </span>
          </label>
        </div>
        <div id="status-error" aria-live="polite" aria-atomic="true">
          {state.errors?.status?.map((error) => (
            <p className="mt-1.5 text-sm text-red-600" key={error}>
              {error}
            </p>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" aria-atomic="true">
        {state.message && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            {state.message}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          href="/dashboard/invoices"
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          Hủy
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Đang lưu..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
