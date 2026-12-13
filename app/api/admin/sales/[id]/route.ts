import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { firstZodError } from "@/lib/validation";
import { salePatchSchema } from "@/lib/commerce-validation";
import { getSalesSummary, updateSale } from "@/lib/commerce-data";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return jsonError("Venta no encontrada", 404);
  const parsed = salePatchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(firstZodError(parsed.error));
  const result = await updateSale(id, parsed.data);
  if (!result.ok) return jsonError(result.error, result.status);
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return NextResponse.json({ ok: true, sale: result.value.sale, summary: await getSalesSummary() });
}
