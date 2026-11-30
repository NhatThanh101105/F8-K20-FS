"use server";

import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, deleteSession } from "@/app/lib/session";

function getSql() {
  return neon((process.env.DATABASE_URL || process.env.POSTGRES_URL)!);
}

export type InvoiceFormState = {
  errors?: {
    customerId?: string[];
    amount?: string[];
    status?: string[];
  };
  message?: string | null;
};

export type LoginFormState = {
  message?: string | null;
};

const InvoiceSchema = z.object({
  customerId: z.coerce
    .number({ message: "Vui lòng chọn khách hàng." })
    .int({ message: "Khách hàng không hợp lệ." })
    .positive({ message: "Vui lòng chọn khách hàng." }),
  amount: z.coerce
    .number({ message: "Vui lòng nhập số tiền hợp lệ." })
    .int({ message: "Số tiền phải là số nguyên." })
    .gt(0, { message: "Số tiền phải lớn hơn 0." }),
  status: z.enum(["pending", "paid"], {
    message: "Vui lòng chọn trạng thái hóa đơn.",
  }),
});

const LoginSchema = z.object({
  email: z.string().trim().email({ message: "Email không hợp lệ." }),
  password: z.string().min(1, { message: "Vui lòng nhập mật khẩu." }),
});

export async function createInvoice(
  _prevState: InvoiceFormState,
  formData: FormData
): Promise<InvoiceFormState> {
  const validatedFields = InvoiceSchema.safeParse({
    customerId: formData.get("customerId"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Thiếu hoặc sai thông tin. Không thể tạo hóa đơn.",
    };
  }

  const { customerId, amount, status } = validatedFields.data;
  const date = new Date().toISOString().split("T")[0];

  try {
    const sql = getSql();
    await sql`
      INSERT INTO invoices (customer_id, amount, status, date)
      VALUES (${customerId}, ${amount}, ${status}, ${date})
    `;
  } catch (error) {
    console.error("Database Error:", error);
    return {
      message: "Lỗi cơ sở dữ liệu: Không thể tạo hóa đơn.",
    };
  }

  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard");
  redirect("/dashboard/invoices");
}

export async function updateInvoice(
  id: string,
  _prevState: InvoiceFormState,
  formData: FormData
): Promise<InvoiceFormState> {
  const validatedFields = InvoiceSchema.safeParse({
    customerId: formData.get("customerId"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Thiếu hoặc sai thông tin. Không thể cập nhật hóa đơn.",
    };
  }

  const { customerId, amount, status } = validatedFields.data;

  try {
    const sql = getSql();
    await sql`
      UPDATE invoices
      SET customer_id = ${customerId}, amount = ${amount}, status = ${status}
      WHERE id = ${id}
    `;
  } catch (error) {
    console.error("Database Error:", error);
    return {
      message: "Lỗi cơ sở dữ liệu: Không thể cập nhật hóa đơn.",
    };
  }

  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard");
  redirect("/dashboard/invoices");
}

export async function deleteInvoice(id: string) {
  try {
    const sql = getSql();
    await sql`
      DELETE FROM invoices
      WHERE id = ${id}
    `;
    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Lỗi cơ sở dữ liệu: Không thể xóa hóa đơn.");
  }
}

export async function login(
  _prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: "Email hoặc mật khẩu không chính xác.",
    };
  }

  const { email, password } = parsed.data;

  try {
    const sql = getSql();
    const users = await sql`
      SELECT id, name, email, password
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `;

    const user = users[0] as
      | { id: string; name: string; email: string; password: string }
      | undefined;

    if (!user) {
      return { message: "Email hoặc mật khẩu không chính xác." };
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return { message: "Email hoặc mật khẩu không chính xác." };
    }

    await createSession({
      id: user.id,
      email: user.email,
      name: user.name,
    });
  } catch (error) {
    console.error("Login Error:", error);
    return {
      message: "Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại.",
    };
  }

  redirect("/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
