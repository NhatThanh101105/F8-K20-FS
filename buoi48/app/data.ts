import { neon } from "@neondatabase/serverless";
import { connection } from "next/server";

function getSql() {
  return neon((process.env.DATABASE_URL || process.env.POSTGRES_URL)!);
}

export interface Invoice {
  id: string;
  customer_id: number;
  amount: number;
  status: string;
  date: string;
  name: string;
}

export interface InvoiceForm {
  id: string;
  customer_id: number;
  amount: number;
  status: "pending" | "paid";
}

export interface Customer {
  id: number;
  name: string;
}

const ITEMS_PER_PAGE = 5;

export async function fetchLatestInvoices(): Promise<Invoice[]> {
  await connection();
  try {
    const sql = getSql();
    const data = await sql`
      SELECT invoices.id, invoices.amount, invoices.status, invoices.date, customers.name
      FROM invoices
      JOIN customers ON invoices.customer_id = customers.id
      ORDER BY invoices.date DESC, invoices.id DESC
      LIMIT 5
    `;

    return data as Invoice[];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch the latest invoices.");
  }
}

export async function fetchFilteredInvoices(
  search: string,
  currentPage: number
): Promise<Invoice[]> {
  await connection();
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;
  try {
    const sql = getSql();
    const data = await sql`
      SELECT invoices.id, invoices.amount, invoices.status, invoices.date, customers.name
      FROM invoices
      JOIN customers ON invoices.customer_id = customers.id
      WHERE customers.name ILIKE ${`%${search}%`}
      ORDER BY invoices.date DESC, invoices.id DESC
      LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
    `;

    return data as Invoice[];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch filtered invoices.");
  }
}

export async function fetchTotalPages(search: string): Promise<number> {
  await connection();
  const limit = ITEMS_PER_PAGE;
  try {
    const sql = getSql();
    const data = await sql`
      SELECT COUNT(*) AS total 
      FROM invoices 
      JOIN customers ON invoices.customer_id = customers.id 
      WHERE customers.name ILIKE ${`%${search}%`};
    `;
    const totalInvoices = Number(data[0].total);
    return Math.ceil(totalInvoices / limit);
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch total pages.");
  }
}

export async function fetchCustomers(): Promise<Customer[]> {
  await connection();
  try {
    const sql = getSql();
    const data = await sql`
      SELECT id, name FROM customers ORDER BY id;
    `;
    return data as Customer[];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch customers.");
  }
}

export async function fetchInvoiceById(id: string): Promise<InvoiceForm | null> {
  await connection();
  try {
    const sql = getSql();
    const data = await sql`
      SELECT id, customer_id, amount, status
      FROM invoices
      WHERE id = ${id};
    `;
    if (data.length === 0) {
      return null;
    }
    return data[0] as InvoiceForm;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch invoice.");
  }
}
