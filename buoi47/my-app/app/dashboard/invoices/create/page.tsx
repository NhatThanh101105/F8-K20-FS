import { Suspense } from "react";
import { fetchCustomers } from "@/app/data";
import { createInvoice } from "@/app/actions";
import InvoiceForm from "@/app/ui/InvoiceForm";

async function CreateInvoiceContent() {
  const customers = await fetchCustomers();

  return (
    <InvoiceForm
      customers={customers}
      action={createInvoice}
      submitLabel="Tạo hóa đơn"
    />
  );
}

export default function CreateInvoicePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Tạo hóa đơn mới</h1>
      <Suspense fallback={<div className="p-4 text-gray-500">Đang tải biểu mẫu...</div>}>
        <CreateInvoiceContent />
      </Suspense>
    </div>
  );
}
