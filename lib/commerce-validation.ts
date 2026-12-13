import { z } from "zod";
import { PAYMENT_METHODS, SALE_CREATE_STATUSES, SALE_STATUSES } from "@/lib/commerce";

const money = z.coerce.number({ invalid_type_error: "Valor inválido" }).int("Usa valores enteros en COP").min(0, "El valor no puede ser negativo").max(1_000_000_000, "Valor demasiado alto");

const dayString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida")
  .optional()
  .or(z.literal("").transform(() => undefined));

const optionalText = (max: number) =>
  z
    .string()
    .max(max, "Texto demasiado largo (máx. " + max + " caracteres)")
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null));

const httpUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => {
    if (!v) return true;
    try {
      const u = new URL(v);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }, "La URL de la factura no es válida")
  .nullish()
  .transform((v) => (v ? v : null));

export const saleInputSchema = z.object({
  customerName: z.string().trim().min(1, "El nombre del cliente es obligatorio").max(120),
  customerPhone: optionalText(40),
  customerCity: optionalText(80),
  paymentMethod: z.enum(PAYMENT_METHODS, { errorMap: () => ({ message: "Selecciona un método de pago" }) }),
  status: z.enum(SALE_CREATE_STATUSES).default("pagada"),
  shippingCost: money.default(0),
  discount: money.default(0),
  saleDate: dayString,
  notes: optionalText(1000),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, "Selecciona un producto en cada línea"),
        quantity: z.coerce.number().int("Cantidad inválida").min(1, "La cantidad debe ser al menos 1").max(10000),
        unitPrice: money,
      })
    )
    .min(1, "Agrega al menos un producto")
    .max(50),
});
export type SaleInput = z.infer<typeof saleInputSchema>;

export const salePatchSchema = z
  .object({
    status: z.enum(SALE_STATUSES).optional(),
    notes: z.string().max(1000).nullable().optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, "No hay cambios para guardar");
export type SalePatch = z.infer<typeof salePatchSchema>;

export const purchaseInputSchema = z.object({
  supplier: z.string().trim().min(1, "El proveedor es obligatorio").max(120),
  invoiceNumber: optionalText(60),
  invoiceUrl: httpUrl,
  invoiceFileName: optionalText(200),
  purchaseDate: dayString,
  notes: optionalText(1000),
  activateAvailable: z.boolean().default(true),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, "Selecciona un producto en cada línea"),
        quantity: z.coerce.number().int("Cantidad inválida").min(1, "La cantidad debe ser al menos 1").max(100000),
        unitCost: money.default(0),
      })
    )
    .min(1, "Agrega al menos un producto")
    .max(50),
});
export type PurchaseInput = z.infer<typeof purchaseInputSchema>;

export const purchasePatchSchema = z
  .object({
    status: z.literal("anulada").optional(),
    notes: z.string().max(1000).nullable().optional(),
    invoiceNumber: z.string().max(60).nullable().optional(),
    invoiceUrl: httpUrl.optional(),
    invoiceFileName: z.string().max(200).nullable().optional(),
  })
  .refine(
    (v) =>
      v.status !== undefined ||
      v.notes !== undefined ||
      v.invoiceNumber !== undefined ||
      v.invoiceUrl !== undefined ||
      v.invoiceFileName !== undefined,
    "No hay cambios para guardar"
  );
export type PurchasePatch = z.infer<typeof purchasePatchSchema>;
