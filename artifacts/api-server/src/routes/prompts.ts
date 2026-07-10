import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import { brandsTable, db, promptsTable, runsTable } from "@workspace/db";
import {
  CreatePromptBody,
  DeletePromptParams,
  ListPromptsParams,
  ListPromptRunsParams,
} from "@workspace/api-zod";
import { findOwnedBrand } from "./brands";

const router: IRouter = Router();

router.get("/brands/:brandId/prompts", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = ListPromptsParams.safeParse(req.params);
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
    .where(eq(promptsTable.brandId, brand.id))
    .orderBy(desc(promptsTable.createdAt));

  const promptsWithStats = await Promise.all(
    prompts.map(async (prompt) => {
      const promptRuns = await db
        .select()
        .from(runsTable)
        .where(eq(runsTable.promptId, prompt.id))
        .orderBy(desc(runsTable.runAt));

      const totalRuns = promptRuns.length;
      const timesMentioned = promptRuns.filter((r) => r.brandMentioned).length;

      return {
        ...prompt,
        totalRuns,
        timesMentioned,
        mentionRate: totalRuns > 0 ? (timesMentioned / totalRuns) * 100 : null,
        lastRunAt: promptRuns[0]?.runAt ?? null,
      };
    }),
  );

  res.json(promptsWithStats);
});

router.post("/brands/:brandId/prompts", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = ListPromptsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreatePromptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const brand = await findOwnedBrand(params.data.brandId, req.user.id);
  if (!brand) {
    res.status(404).json({ error: "Brand not found" });
    return;
  }

  const [prompt] = await db
    .insert(promptsTable)
    .values({ ...parsed.data, brandId: brand.id })
    .returning();

  res.status(201).json(prompt);
});

router.delete("/prompts/:promptId", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = DeletePromptParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [prompt] = await db
    .select({ id: promptsTable.id })
    .from(promptsTable)
    .innerJoin(brandsTable, eq(promptsTable.brandId, brandsTable.id))
    .where(
      and(
        eq(promptsTable.id, params.data.promptId),
        eq(brandsTable.userId, req.user.id),
      ),
    );

  if (!prompt) {
    res.status(404).json({ error: "Prompt not found" });
    return;
  }

  await db.delete(promptsTable).where(eq(promptsTable.id, params.data.promptId));

  res.sendStatus(204);
});

router.get("/prompts/:promptId/runs", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = ListPromptRunsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [prompt] = await db
    .select({ id: promptsTable.id })
    .from(promptsTable)
    .innerJoin(brandsTable, eq(promptsTable.brandId, brandsTable.id))
    .where(
      and(
        eq(promptsTable.id, params.data.promptId),
        eq(brandsTable.userId, req.user.id),
      ),
    );

  if (!prompt) {
    res.status(404).json({ error: "Prompt not found" });
    return;
  }

  const runs = await db
    .select()
    .from(runsTable)
    .where(eq(runsTable.promptId, params.data.promptId))
    .orderBy(desc(runsTable.runAt));

  res.json(runs);
});

export default router;
