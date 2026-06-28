import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, reviewsTable } from "@workspace/db";
import {
  ListReviewsQueryParams,
  ListReviewsResponse,
  CreateReviewBody,
  CreateReviewResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/reviews", async (req, res): Promise<void> => {
  const params = ListReviewsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let results = await db
    .select()
    .from(reviewsTable)
    .orderBy(reviewsTable.createdAt);

  if (params.data.productId) {
    results = results.filter((r) => r.productId === params.data.productId);
  }

  if (params.data.limit) {
    results = results.slice(0, params.data.limit);
  }

  res.json(
    ListReviewsResponse.parse(
      results.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))
    )
  );
});

router.post("/reviews", async (req, res): Promise<void> => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [review] = await db.insert(reviewsTable).values(parsed.data).returning();
  res.status(201).json(
    CreateReviewResponse.parse({ ...review, createdAt: review.createdAt.toISOString() })
  );
});

export default router;
