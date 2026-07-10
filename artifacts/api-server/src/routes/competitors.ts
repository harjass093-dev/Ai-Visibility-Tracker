import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { brandsTable, competitorsTable, db } from "@workspace/db";
import {
  CreateCompetitorBody,
  DeleteCompetitorParams,
  ListCompetitorsParams,
} from "@workspace/api-zod";
import { findOwnedBrand } from "./brands";

const router: IRouter = Router();

router.get(
  "/brands/:brandId/competitors",
  async (req, res): Promise<void> => {
    if (!req.isAuthenticated()) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const params = ListCompetitorsParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const brand = await findOwnedBrand(params.data.brandId, req.user.id);
    if (!brand) {
      res.status(404).json({ error: "Brand not found" });
      return;
    }

    const competitors = await db
      .select()
      .from(competitorsTable)
      .where(eq(competitorsTable.brandId, brand.id));

    res.json(competitors);
  },
);

router.post(
  "/brands/:brandId/competitors",
  async (req, res): Promise<void> => {
    if (!req.isAuthenticated()) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const params = ListCompetitorsParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = CreateCompetitorBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const brand = await findOwnedBrand(params.data.brandId, req.user.id);
    if (!brand) {
      res.status(404).json({ error: "Brand not found" });
      return;
    }

    const [competitor] = await db
      .insert(competitorsTable)
      .values({ ...parsed.data, brandId: brand.id })
      .returning();

    res.status(201).json(competitor);
  },
);

router.delete("/competitors/:competitorId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = DeleteCompetitorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [competitor] = await db
    .select({ id: competitorsTable.id, brandId: competitorsTable.brandId })
    .from(competitorsTable)
    .innerJoin(brandsTable, eq(competitorsTable.brandId, brandsTable.id))
    .where(
      and(
        eq(competitorsTable.id, params.data.competitorId),
        eq(brandsTable.userId, req.user.id),
      ),
    );

  if (!competitor) {
    res.status(404).json({ error: "Competitor not found" });
    return;
  }

  await db
    .delete(competitorsTable)
    .where(eq(competitorsTable.id, params.data.competitorId));

  res.sendStatus(204);
});

export default router;
