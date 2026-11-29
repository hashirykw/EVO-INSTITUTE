# EVO Institute — evo-institute.nexlyr.solutions

Website for **EVO Institute**, an institute for O & A Levels in Bahadurabad, Karachi. Built by **Nexlyr Solutions**.

## Pages
`/` home (3D campus tour + billboard drive) · `/programmes` · `/faculty` · `/campus` (3D explorer) · `/ai-checker` · `/portal` (students) · `/parent` · `/teachers` · `/register` (admission, demo account, teach at EVO) · `/contact`

## Structure
- Static HTML in the root is **generated**: edit `tools/pages/*.html` and `tools/partials/*`, then run `python3 tools/build.py`.
- `config.js` holds contacts, faculty and subjects (one place to update).
- `assets/js/campus3d.js` 3D building · `drive3d.js` billboard drive · `portal.js` portals + demo accounts · `checker.js` AI checker front end.
- `api/check.js` Vercel function for the AI checker.

## AI checker — Vercel environment variables
| Variable | Value |
|---|---|
| `ANTHROPIC_API_KEY` | API key from console.anthropic.com (required) |
| `STUDENT_CODES` | Class codes, comma-separated, e.g. `EVO26,NEXGEN26` (required) |
| `AI_MODEL` | optional, default `claude-haiku-5-5` |
| `AI_TEST_MODEL` | optional model for tests |
| `CHECKER_OFF` | set to `1` to pause the checker |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | optional, saves every check to a `checks` table |

Until the key and codes are set, the checker shows a sample result.

## Portals
The portals run on preview data stored in the visitor's browser (labelled "Preview data"). Sample logins use password `EVO-DEMO`: students `EVO-0001`…`EVO-0006`, parents `P-1001`…`P-1005`, teachers `T-01`… . `/register#demo` creates a demo student + parent account. Connecting a real database (Supabase) replaces `EVODB` in `portal.js` with the same data shapes.
