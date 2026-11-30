import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fetchCustomers, fetchInvoiceById } from "@/app/data";
import { updateInvoice } from "@/app/actions";
import InvoiceForm from "@/app/ui/InvoiceForm";

async function EditInvoiceContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [invoice, customers] = await Promise.all([
    fetchInvoiceById(id),
    fetchCustomers(),
  ]);

  if (!invoice) {
    notFound();
  }

  const updateInvoiceWithId = updateInvoice.bind(null, invoice.id);

  return (
    <InvoiceForm
      customers={customers}
      action={updateInvoiceWithId}
      invoice={invoice}
      submitLabel="Lưu thay đổi"
    />
  );
}

export default function EditInvoicePage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Sửa hóa đơn</h1>
      <Suspense fallback={<div className="p-4 text-gray-500">Đang tải hóa đơn...</div>}>
        <EditInvoiceContent params={props.params} />
      </Suspense>
    </div>
  );
}
