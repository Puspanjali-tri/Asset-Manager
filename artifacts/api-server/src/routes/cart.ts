import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import {
  GetCartQueryParams,
  GetCartResponse,
  AddToCartBody,
  AddToCartResponse,
  UpdateCartItemParams,
  UpdateCartItemBody,
  UpdateCartItemResponse,
  RemoveCartItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/cart", async (req, res): Promise<void> => {
  const params = GetCartQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const items = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.sessionId, params.data.sessionId));

  const itemsWithProducts = await Promise.all(
    items.map(async (item) => {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId));
      return { ...item, product };
    })
  );

  const validItems = itemsWithProducts.filter((i) => i.product);
  const subtotal = validItems.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );
  const itemCount = validItems.reduce((sum, i) => sum + i.quantity, 0);

  res.json(
    GetCartResponse.parse({ items: validItems, subtotal, itemCount })
  );
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(cartItemsTable)
    .where(
      and(
        eq(cartItemsTable.sessionId, parsed.data.sessionId),
        eq(cartItemsTable.productId, parsed.data.productId)
      )
    );

  let cartItem;
  if (existing.length > 0) {
    const [updated] = await db
      .update(cartItemsTable)
      .set({ quantity: existing[0].quantity + parsed.data.quantity })
      .where(eq(cartItemsTable.id, existing[0].id))
      .returning();
    cartItem = updated;
  } else {
    const [created] = await db
      .insert(cartItemsTable)
      .values(parsed.data)
      .returning();
    cartItem = created;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, cartItem.productId));

  res.status(201).json(AddToCartResponse.parse({ ...cartItem, product }));
});

router.patch("/cart/:itemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const paramsParsed = UpdateCartItemParams.safeParse({ itemId: parseInt(raw, 10) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid item id" });
    return;
  }

  const bodyParsed = UpdateCartItemBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }

  const [updated] = await db
    .update(cartItemsTable)
    .set({ quantity: bodyParsed.data.quantity })
    .where(eq(cartItemsTable.id, paramsParsed.data.itemId))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, updated.productId));

  res.json(UpdateCartItemResponse.parse({ ...updated, product }));
});

router.delete("/cart/:itemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const parsed = RemoveCartItemParams.safeParse({ itemId: parseInt(raw, 10) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid item id" });
    return;
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, parsed.data.itemId));
  res.sendStatus(204);
});

export default router;
