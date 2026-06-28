import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, wishlistItemsTable, productsTable } from "@workspace/db";
import {
  GetWishlistQueryParams,
  GetWishlistResponse,
  AddToWishlistBody,
  AddToWishlistResponse,
  RemoveFromWishlistParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/wishlist", async (req, res): Promise<void> => {
  const params = GetWishlistQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const items = await db
    .select()
    .from(wishlistItemsTable)
    .where(eq(wishlistItemsTable.sessionId, params.data.sessionId));

  const itemsWithProducts = await Promise.all(
    items.map(async (item) => {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId));
      return { ...item, product };
    })
  );

  const valid = itemsWithProducts.filter((i) => i.product);
  res.json(GetWishlistResponse.parse(valid));
});

router.post("/wishlist", async (req, res): Promise<void> => {
  const parsed = AddToWishlistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(wishlistItemsTable)
    .where(
      and(
        eq(wishlistItemsTable.sessionId, parsed.data.sessionId),
        eq(wishlistItemsTable.productId, parsed.data.productId)
      )
    );

  if (existing.length > 0) {
    const [product] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.id, existing[0].productId));
    res.status(201).json(AddToWishlistResponse.parse({ ...existing[0], product }));
    return;
  }

  const [item] = await db.insert(wishlistItemsTable).values(parsed.data).returning();
  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, item.productId));

  res.status(201).json(AddToWishlistResponse.parse({ ...item, product }));
});

router.delete("/wishlist/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = RemoveFromWishlistParams.safeParse({ id: parseInt(raw, 10) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(wishlistItemsTable).where(eq(wishlistItemsTable.id, parsed.data.id));
  res.sendStatus(204);
});

export default router;
