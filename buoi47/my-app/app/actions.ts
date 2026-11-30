"use server";

import { neon } from "@neondatabase/serverless";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

function getSql() {
  return neon((process.env.DATABASE_URL || process.env.POSTGRES_URL)!);
}

const InvoiceSchema = z.object({
  customerId: z.coerce
    .number()
    .int()
    .positive({ message: "Vui lòng chọn khách hàng hợp lệ." }),
  amount: z.coerce
    .number()
    .int()
    .positive({ message: "Số tiền phải là số nguyên dương." }),
  status: z.enum(["pending", "paid"], {
    message: "Trạng thái phải là pending hoặc paid.",
  }),
});

export async function createInvoice(formData: FormData) {
  const { customerId, amount, status } = InvoiceSchema.parse({
    customerId: formData.get("customerId"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  });

  const date = new Date().toISOString().split("T")[0];

  const sql = getSql();
  await sql`
    INSERT INTO invoices (customer_id, amount, status, date)
    VALUES (${customerId}, ${amount}, ${status}, ${date})
  `;

  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard");
  redirect("/dashboard/invoices");
}

export async function updateInvoice(id: string, formData: FormData) {
  const { customerId, amount, status } = InvoiceSchema.parse({
    customerId: formData.get("customerId"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  });

  const sql = getSql();
  await sql`
    UPDATE invoices
    SET customer_id = ${customerId}, amount = ${amount}, status = ${status}
    WHERE id = ${id}
  `;

  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard");
  redirect("/dashboard/invoices");
}

export async function deleteInvoice(id: string) {
  const sql = getSql();
  await sql`
    DELETE FROM invoices
    WHERE id = ${id}
  `;

  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard");
}
