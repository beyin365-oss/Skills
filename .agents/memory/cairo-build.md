---
name: Cairo build decisions
description: Key fixes and patterns established during the Cairo MVP build
---

## Orval + Zod v3 integer fix
Orval 8.23 generates `zod.int()` for OpenAPI `integer` fields, but the workspace uses Zod v3 which has no `.int()` standalone method.
**Fix:** Change all `type: integer` fields to `type: number` in openapi.yaml (`sed -i 's/type: integer/type: number/g'`). If nullable integers still slip through in the generated file, patch with `sed -i 's/zod\.int()/zod.number()/g'` on the generated ts file.
**Why:** The catalog pins `zod: ^3.25.76`; `.int()` is Zod v4 syntax.

## API completion rate is a decimal (0–1)
The backend returns `completionRate` and `draftUsageRate` as decimals (0–1), not percentages.
Frontend must display as `(Number(val) * 100).toFixed(0) + '%'`.
**Why:** Drizzle division produces floats; API spec does not specify %; design subagent displayed raw value.

## Seed-on-startup pattern
`lib/seed.ts` runs inside the `app.listen` callback in `index.ts`. It checks for existing rows before inserting (idempotent). Seed includes workspace, connections, 8 action items, 20 skills, 3 skill installs, 5 skill runs, 3 approvals, 8 weekly reports.
**Why:** No separate seed script; keeps the dev loop simple and ensures fresh envs always have data.

## ActivityIcon naming conflict
`queue-detail.tsx` defines a local `function ActivityIcon(props)` SVG at the bottom of the file. Do NOT import or alias `Activity as ActivityIcon` from lucide-react in that file — it causes a duplicate declaration build error.
