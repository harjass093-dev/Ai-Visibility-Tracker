import { Router, type IRouter } from "express";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import {
  brandsTable,
  competitorsTable,
  db,
  promptsTable,
  runsTable,
} from "@workspace/db";
import {
  CreateBrandBody,
  UpdateBrandBody,
  GetBrandDashboardParams,
  GetBrandParams,
  UpdateBrandParams,
  DeleteBrandParams,
  ListBrandRunsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/brands", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const brands = await db
    .select()
    .from(brandsTable)
    .where(eq(brandsTable.userId, req.user.id))
    .orderBy(desc(brandsTable.createdAt));

  res.json(brands);
});

router.post("/brands", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateBrandBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [brand] = await db
    .insert(brandsTable)
    .values({ ...parsed.data, userId: req.user.id })
    .returning();

  res.status(201).json(brand);
});

async function findOwnedBrand(brandId: number, userId: string) {
  const [brand] = await db
    .select()
    .from(brandsTable)
    .where(and(eq(brandsTable.id, brandId), eq(brandsTable.userId, userId)));
  return brand;
}

router.get("/brands/:brandId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = GetBrandParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const brand = await findOwnedBrand(params.data.brandId, req.user.id);
  if (!brand) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  res.json(brand);
});

router.patch("/brands/:brandId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = UpdateBrandParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBrandBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await findOwnedBrand(params.data.brandId, req.user.id);
  if (!existing) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  const [brand] = await db
    .update(brandsTable)
    .set(parsed.data)
    .where(eq(brandsTable.id, params.data.brandId))
    .returning();

  res.json(brand);
});

router.delete("/brands/:brandId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = DeleteBrandParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const existing = await findOwnedBrand(params.data.brandId, req.user.id);
  if (!existing) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  await db.delete(brandsTable).where(eq(brandsTable.id, params.data.brandId));

  res.sendStatus(204);
});

router.get("/brands/:brandId/dashboard", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = GetBrandDashboardParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const brand = await findOwnedBrand(params.data.brandId, req.user.id);
  if (!brand) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  const prompts = await db
    .select()
    .from(promptsTable)
    .where(eq(promptsTable.brandId, brand.id));

  const promptIds = prompts.map((p) => p.id);

  const runs = promptIds.length
    ? await db
        .select()
        .from(runsTable)
        .where(inArray(runsTable.promptId, promptIds))
        .orderBy(desc(runsTable.runAt))
    : [];

  const runsByPrompt = new Map<number, typeof runs>();
  for (const run of runs) {
    const list = runsByPrompt.get(run.promptId) ?? [];
    list.push(run);
    runsByPrompt.set(run.promptId, list);
  }

  const promptStats = prompts.map((prompt) => {
    const promptRuns = runsByPrompt.get(prompt.id) ?? [];
    const totalRuns = promptRuns.length;
    const timesMentioned = promptRuns.filter((r) => r.brandMentioned).length;
    return {
      ...prompt,
      totalRuns,
      timesMentioned,
      mentionRate: totalRuns > 0 ? (timesMentioned / totalRuns) * 100 : null,
      lastRunAt: promptRuns[0]?.runAt ?? null,
    };
  });

  const totalRuns = runs.length;
  const totalMentioned = runs.filter((r) => r.brandMentioned).length;
  const overallMentionRate =
    totalRuns > 0 ? (totalMentioned / totalRuns) * 100 : null;

  const competitors = await db
    .select()
    .from(competitorsTable)
    .where(eq(competitorsTable.brandId, brand.id));

  const competitorStats = competitors.map((competitor) => {
    const timesMentioned = runs.filter((r) =>
      r.competitorsMentioned.includes(competitor.name),
    ).length;
    return {
      name: competitor.name,
      timesMentioned,
      mentionRate: totalRuns > 0 ? (timesMentioned / totalRuns) * 100 : 0,
    };
  });

  const promptTextById = new Map(prompts.map((p) => [p.id, p.promptText]));
  const recentRuns = runs.slice(0, 20).map((run) => ({
    ...run,
    promptText: promptTextById.get(run.promptId) ?? "",
  }));

  res.json({
    brand,
    overallMentionRate,
    totalRuns,
    promptStats,
    competitorStats,
    recentRuns,
  });
});

router.get("/brands/:brandId/runs", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = ListBrandRunsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const brand = await findOwnedBrand(params.data.brandId, req.user.id);
  if (!brand) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  const rows = await db
    .select({
      id: runsTable.id,
      promptId: runsTable.promptId,
      promptText: promptsTable.promptText,
      aiModel: runsTable.aiModel,
      brandMentioned: runsTable.brandMentioned,
      sentiment: runsTable.sentiment,
      competitorsMentioned: runsTable.competitorsMentioned,
      rawResponse: runsTable.rawResponse,
      runAt: runsTable.runAt,
    })
    .from(runsTable)
    .innerJoin(promptsTable, eq(runsTable.promptId, promptsTable.id))
    .where(eq(promptsTable.brandId, brand.id))
    .orderBy(desc(runsTable.runAt))
    .limit(20);

  res.json(rows);
});

export { findOwnedBrand };
export default router;
