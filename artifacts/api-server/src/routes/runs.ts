import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import {
  brandsTable,
  competitorsTable,
  db,
  promptsTable,
  runsTable,
} from "@workspace/db";
import { RunPromptCheckParams, RunAllBrandChecksParams } from "@workspace/api-zod";
import { runMentionCheck } from "../lib/groq";
import { findOwnedBrand } from "./brands";

const router: IRouter = Router();

async function executeCheck(promptId: number, brandId: number, brandName: string) {
  const [prompt] = await db
    .select()
    .from(promptsTable)
    .where(eq(promptsTable.id, promptId));

  if (!prompt) return null;

  const competitors = await db
    .select()
    .from(competitorsTable)
    .where(eq(competitorsTable.brandId, brandId));

  const result = await runMentionCheck(
    prompt.promptText,
    brandName,
    competitors.map((c) => c.name),
  );

  const [run] = await db
    .insert(runsTable)
    .values({
      promptId: prompt.id,
      aiModel: result.aiModel,
      brandMentioned: result.brandMentioned,
      sentiment: result.sentiment,
      competitorsMentioned: result.competitorsMentioned,
      rawResponse: result.rawResponse,
    })
    .returning();

  return run;
}

router.post("/prompts/:promptId/check", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = RunPromptCheckParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({ brandId: promptsTable.brandId, brandName: brandsTable.name })
    .from(promptsTable)
    .innerJoin(brandsTable, eq(promptsTable.brandId, brandsTable.id))
    .where(
      and(
        eq(promptsTable.id, params.data.promptId),
        eq(brandsTable.userId, req.user.id),
      ),
    );

  if (!row) {
    res.status(404).json({ error: "Prompt not found" });
    return;
  }

  try {
    const run = await executeCheck(params.data.promptId, row.brandId, row.brandName);
    if (!run) {
      res.status(404).json({ error: "Prompt not found" });
      return;
    }
    res.status(201).json(run);
  } catch (err) {
    req.log.error({ err }, "Failed to run prompt check");
    res.status(502).json({ error: "AI provider request failed" });
  }
});

router.post("/brands/:brandId/check-all", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = RunAllBrandChecksParams.safeParse(req.params);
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

  try {
    const runs = [];
    for (const prompt of prompts) {
      const run = await executeCheck(prompt.id, brand.id, brand.name);
      if (run) runs.push(run);
    }
    res.json(runs);
  } catch (err) {
    req.log.error({ err }, "Failed to run brand checks");
    res.status(502).json({ error: "AI provider request failed" });
  }
});

export default router;
