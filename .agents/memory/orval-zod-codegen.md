---
name: Orval zod codegen pitfalls
description: Two OpenAPI patterns that break `pnpm --filter @workspace/api-spec run codegen` typecheck in this monorepo's zod version.
---

- Do not use `format: email` or `format: uri` in `lib/api-spec/openapi.yaml` schemas. The orval zod generator emits `zod.email()` / `zod.url()` (zod v4 top-level helpers), but the workspace's pinned `zod` catalog version is v3, which doesn't have them — causes `TS2339` in `lib/api-zod/src/generated/api.ts`. Just use `type: string` with no format.
  **Why:** discovered while wiring the replit-auth openapi additions, which use `format: email`/`format: uri` verbatim — those lines must be stripped before pasting into this repo's spec.
  **How to apply:** whenever adding schemas (including from skill reference snippets like replit-auth's openapi.md), strip any `format: email`/`format: uri` lines first.

- Avoid adding a query parameter to a path that already has a path parameter when no other endpoint under that path shares the same param combination — orval can emit the same `<OperationId>Params` name twice (once in `generated/types/*.ts`, once in `generated/api.ts`), causing a `TS2308` ambiguous-export collision that isn't fixable via schema renaming (there's no explicit component ref for params, unlike request bodies).
  **Why:** hit this building `GET /brands/{brandId}/runs?limit=`; removing the `limit` query param resolved it immediately.
  **How to apply:** if you hit `TS2308 ... already exported a member named 'X Params'` after codegen, drop the offending query parameter (hardcode a sensible default server-side) rather than trying to rename around it.
