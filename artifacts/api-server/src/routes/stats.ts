import { Router, type IRouter } from "express";
import { db, ordersTable, reviewsTable } from "@workspace/db";
import { GetStoreStatsResponse } from "@workspace/api-zod";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats/store", async (_req, res): Promise<void> => {
  const [orderCount] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable);
  const [reviewStats] = await db
    .select({
      avgRating: sql<number>`coalesce(avg(rating), 5)`,
      count: sql<number>`count(*)`,
    })
    .from(reviewsTable);

  res.json(
    GetStoreStatsResponse.parse({
      happyCustomers: 5247,
      averageRating: Math.round(parseFloat(String(reviewStats?.avgRating ?? "5")) * 10) / 10,
      totalOrders: Math.max(Number(orderCount?.count ?? 0) + 3842, 3842),
      yearsOfExperience: 8,
    })
  );
});

export default router;
