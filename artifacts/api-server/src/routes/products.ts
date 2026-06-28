import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  ListProductsResponse,
  GetProductParams,
  GetProductResponse,
  CreateProductBody,
  CreateProductResponse,
  GetFeaturedProductsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.isFeatured, true));
  res.json(GetFeaturedProductsResponse.parse(products));
});

router.get("/products", async (req, res): Promise<void> => {
  const params = ListProductsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let query = db.select().from(productsTable);
  const conditions = [];

  if (params.data.category) {
    conditions.push(eq(productsTable.category, params.data.category));
  }
  if (params.data.featured !== undefined) {
    conditions.push(eq(productsTable.isFeatured, params.data.featured));
  }
  if (params.data.bestSeller !== undefined) {
    conditions.push(eq(productsTable.isBestSeller, params.data.bestSeller));
  }

  let results;
  if (conditions.length > 0) {
    results = await (query as any).where(and(...conditions));
  } else {
    results = await query;
  }

  if (params.data.limit) {
    results = results.slice(0, params.data.limit);
  }

  res.json(ListProductsResponse.parse(results));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = GetProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, parsed.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(GetProductResponse.parse(product));
});

router.post("/products", async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.insert(productsTable).values(parsed.data).returning();
  res.status(201).json(CreateProductResponse.parse(product));
});

export default router;
