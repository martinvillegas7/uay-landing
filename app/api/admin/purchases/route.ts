import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { isDatabaseConfigured } from "@/lib/db";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { firstZodError } from "@/lib/validation";
import { purchaseInputSchema } from "@/lib/commerce-validation";
import { createPurchase, getPurchasesSummary, listPurchases } from "@/lib/commerce-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!isDatabaseConfigured()) return jsonError("La base de datos no está conectada.", 503);
  const sp = req.nextUrl.searchParams;
  const [list, summary] = await Promise.all([
    listPurchases({ status: sp.get("status"), q: sp.get("q"), from: sp.get("from"), to: sp.get("to") }),
    getPurchasesSummary(),
  ]);
  return NextResponse.json({ ok: true, purchases: list, summary });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  const parsed = purchaseInputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(firstZodError(parsed.error));
  const result = await createPurchase(parsed.data);
  if (!result.ok) return jsonError(result.error, result.status);
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return NextResponse.json({
    ok: true,
    purchase: result.value.purchase,
    activated: result.value.activated,
    summary: await getPurchasesSummary(),
  });
}
