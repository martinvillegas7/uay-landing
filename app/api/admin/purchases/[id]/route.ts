import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { firstZodError } from "@/lib/validation";
import { purchasePatchSchema } from "@/lib/commerce-validation";
import { getPurchasesSummary, updatePurchase } from "@/lib/commerce-data";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return jsonError("Compra no encontrada", 404);
  const parsed = purchasePatchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(firstZodError(parsed.error));
  const result = await updatePurchase(id, parsed.data);
  if (!result.ok) return jsonError(result.error, result.status);
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return NextResponse.json({ ok: true, purchase: result.value.purchase, summary: await getPurchasesSummary() });
}
