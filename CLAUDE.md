# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A demo of the 4-level HCXAI (Human-Centred Explainable AI) spectrum applied to a loan-approval
classifier, based on "Design Principles for Human-Centred Explainable AI: A Scoping Review"
(Hughes et al., 2026). Model: RandomForest trained on the UCI German Credit dataset (1,000 loan
profiles, 20 features) — `n_estimators=200, max_depth=15, min_samples_leaf=2`, stratified 80/20
train/test split, `random_state=42`. This exact config is duplicated in both `model/train.py` and
`server.py`'s `/api/train` — keep them identical (see "Working in this repo").

**Two parts**: `server.py` is a FastAPI backend exposing the model/SHAP/counterfactual logic as a
JSON API under `/api/*` (no HTML in it anymore). `frontend/` is a React + TypeScript + Vite SPA that
consumes that API and is built to static files; `server.py` mounts `frontend/dist` at `/` via
`StaticFiles(html=True)` once it exists. This replaced an earlier single-file architecture where the
entire HTML/CSS/vanilla-JS frontend was inlined as one Python string in `server.py` — that approach
had no build step, no type safety, no escaping (raw `innerHTML` string interpolation — an XSS risk
the moment any field stops being fixed demo data), and no error handling (a failed `fetch` left the
UI on an infinite skeleton loader). Don't reintroduce that pattern. A prior Streamlit implementation
(`app.py` + `hcxai/*.py` + `xai/*.py`) was removed even earlier; don't recreate that either.

## Commands

```bash
pip install -r requirements.txt
python model/train.py                          # trains RandomForest, writes model/loan_model.pkl
cd frontend && npm install && npm run build && cd ..   # builds frontend/dist
python server.py                               # serves API + built frontend on port 8502
```

For frontend development with hot reload: run `python server.py` in one terminal, `cd frontend &&
npm run dev` in another (Vite dev server on :5173, proxies `/api/*` to :8502 per `vite.config.ts`).
If `frontend/dist` doesn't exist yet, `python server.py` only serves `/api/*` — nothing at `/`.

`POST /api/ask` (LLM Q&A) needs a `.env` file at the repo root with `DEEPSEEK_API_KEY=...` (copy
`.env.example`) — everything else works without it. `.env` is gitignored; never commit a real key.

There is no backend test suite, lint config, or CI in this repo (the frontend has `tsc` type-checking
as part of `npm run build`, and `oxlint` is configured but not wired into a script beyond `npm run
lint`). `model/loan_model.pkl` is gitignored and must be regenerated locally before the app will run.
`server.py` reads it from `model/loan_model.pkl` relative to its own directory — it explicitly
`chdir`s there first via `os.path.dirname(os.path.abspath(__file__))`, so it can be launched from any
working directory. `frontend/node_modules/` and `frontend/dist/` are both gitignored.

## Architecture

**Data flow:** a user picks one of the fixed loan profiles in `data/profiles.json` → raw feature
dict → `encode_features` (LabelEncoder per categorical column, using encoders saved alongside the
model in the pickle) → RandomForest `predict`/`predict_proba` → result dict with `prediction` (0/1),
`probability_good`, `probability_bad`, `label` (Vietnamese: "Chấp nhận"/"Từ chối"), `confidence`.

**The 4 levels** (escalating explanation richness):

| Level | Name | What it shows |
|---|---|---|
| 0 | Black Box | Result only, no explanation |
| 1 | Technical XAI | SHAP `TreeExplainer` values + top-5 feature table, `shap_value` per feature |
| 2 | Basic HCXAI | Same top-4 SHAP features as Level 1, rephrased into one plain-Vietnamese sentence per feature via `REASON_TEMPLATES` |
| 3 | Full HCXAI | Counterfactual "what-if" scenarios (model-verified local search), traceability info, adaptable/conversational framing, tags for the 10 HCXAI principles |

Level 2 is derived from the **same** `/api/explain` SHAP response as Level 1 (the `Level1` and
`Level2` React components both call it independently) — it takes the top 4 features by
`|shap_value|` and renders one sentence each via `reasonSentence()` in
`frontend/src/data/reasonTemplates.ts` (falling back to a generic "đang là điểm cộng / đang ảnh
hưởng bất lợi" phrasing for any feature not in `REASON_TEMPLATES`). This is a simplification of the
same explanation, not an independent one — if you add a feature to `FEATURE_META`
(`frontend/src/data/featureMeta.ts`), consider adding a matching entry to `REASON_TEMPLATES` too, or
it'll fall back to the generic phrasing.

**Counterfactuals** (`counterfactuals_endpoint` in `server.py`) run a bounded local search verified
against the live model, not a fixed template: for a rejected loan, `_search_decrease` shrinks
`credit_amount` / `duration` through a fixed list of factors (0.9 → 0.3) and returns the first one
whose `model.predict_proba` crosses 0.5 into "approved" (or the smallest value tried plus its actual
probability, honestly labeled as "not enough to flip", if none do); a third scenario tries setting
`property=real_estate` once and reports the resulting probability either way. For an approved loan,
`_search_increase` grows `credit_amount` through increasing factors (1.1 → 2.0) and returns the
largest one that stays "approved" (a boundary search). Every returned scenario's `logic` string is
generated from the actual search result (values, factors, `predict_proba` output) — there is no
fixed 50%/30% guess anymore. `what_if`/what-if application still just applies a `changes` dict on
top of the original features and re-runs `/api/predict`.

**`principles/principles_data.py`** holds the static mapping from each level to the HCXAI paper's
design principles (code, count, Vietnamese summary) and the 4 top-level "areas" from the paper —
rendered in the right-hand sidebar to give the demo's academic framing. Served via `GET /api/principles`.
Treat this mapping as a claim the UI must actually deliver on, not just a label — a past audit found
several principles tagged but not implemented (see "HCXAI principle coverage" below); when adding a
new principle tag anywhere, implement the behavior it names in the same change.

**Case Similarity/Dissimilarity** (`find_similar_cases`/`get_similarity_index` in `server.py`, via
`POST /api/similar`) is a k-NN lookup over the full labeled dataset — categorical columns are
**one-hot encoded** (not fed through the model's `LabelEncoder` codes) and numeric columns are
z-scored, then combined via Euclidean distance. Do not "simplify" this back to raw encoder codes:
`LabelEncoder` assigns integers in alphabetical category order (e.g. `purpose`: business=0,
car_new=1, car_used=2...), so Euclidean distance on those codes treats alphabetically-adjacent
categories as similar for no real reason — this was a real bug caught and fixed in this codebase, not
a hypothetical one. It excludes near-zero-distance matches so a demo profile that is itself a real
dataset row doesn't return itself as its own "nearest neighbor". Rendered in Level 1 under the SHAP
table. The same index also powers **Novelty/Abnormality** detection: `NearestNeighbors` computes each
training row's own nearest-neighbor distance once at startup, and the 90th percentile of that
distribution (`novelty_threshold`, cached alongside the index) is the cutoff past which a queried
profile is flagged `is_novel` in the API response and shown a warning in the UI.

**Fairness snapshot** (`get_model_metrics` → `fairness` key in `/api/model-info`, rendered in the
Model Overview panel) reports predicted approval rate by gender (derived from `personal_status`) and
by age band, computed over the whole dataset with the trained model. This is disclosure, not a
fairness audit — no equalized-odds/demographic-parity testing, no confound control — and the UI copy
says so explicitly. Don't remove that caveat; `age` and `personal_status` are both live model inputs
and both rank in the top-8 global feature importances, so the gap shown is a real, not cherry-picked,
observation worth being upfront about.

**Role-adaptive framing** (`ROLES`/`ROLE_FRAMING` in `frontend/src/data/roleFraming.ts`, `role` state
lifted to `App.tsx`) is what makes the "Adaptable" principle real instead of a static label: a role
switcher (Khách hàng / Nhân viên tín dụng / Chuyên viên phân tích) changes the Level 2 closing note
and the Level 3 "Thích ứng" card text. When editing Level 2/3 copy, update all three roles in
`ROLE_FRAMING`, not just one.

**Free-form Controllable editor** (the custom feature/value picker in `Level3.tsx`, "Kiểm soát" card)
lets the user pick *any* feature from `FEATURE_META` and set an arbitrary valid value (a `<select>`
of known categories for categorical features, a number input for numeric ones), calling
`onApplyCustom` → `App.tsx`'s `applyCustom()` → `/api/predict` — on top of the fixed
counterfactual-search scenarios, not replacing them.

**LLM Q&A** (`POST /api/ask` in `server.py`; the free-text box in `Level3.tsx`'s "Hội thoại" card)
is a real open-ended-question feature (DeepSeek chat completions API), but it is **grounded, not
free-form generation**: `_build_ask_context()` renders the actual computed prediction, SHAP top
features, similar-case lookup, and counterfactual scenarios into plain text, and `ASK_SYSTEM_PROMPT`
instructs the model to answer *only* from that block and say so explicitly when a question can't be
answered from it (verified in testing: asking about a 50%-reduction scenario when only a 30% one had
been computed made the model say "không có thông tin... không thể trả lời chính xác" rather than
inventing a number). Do not change this to send the question straight to the LLM without the context
block — that would turn a grounded XAI feature into an ungrounded chatbot that can hallucinate reasons
the model never actually used.
- Requires `DEEPSEEK_API_KEY` in a `.env` file (gitignored, see `.env.example`) — `load_dotenv()` is
  called once at import time. If the key is missing, the endpoint returns `503` with a clear message
  instead of crashing; if the DeepSeek call itself fails/times out, it returns `502`/`504` — the
  frontend surfaces whatever `detail` string the backend sends (see `api.ts`'s `request()`), so keep
  raising `HTTPException(status_code=..., detail="human-readable message")` rather than letting
  exceptions bubble up raw.
- This sends the full feature dict (a loan applicant's data) to a third-party API (DeepSeek, hosted
  outside Vietnam) on every question. Fine for this local demo; a real deployment would need to treat
  this as a data-sharing/cross-border-transfer decision, not just an implementation detail — don't
  silently carry it into anything handling real customer data.

### `server.py` specifics
- Endpoints: `GET /api/profiles`, `POST /api/predict`, `POST /api/counterfactuals`,
  `POST /api/explain` (SHAP), `POST /api/similar` (k-NN case similarity), `POST /api/ask` (grounded
  LLM Q&A, see "LLM Q&A" above), `GET /api/principles`,
  `GET /api/model-info` (cached global accuracy/AUC/top-features/trained_at, no retraining),
  `GET /api/train` (retrains and overwrites `model/loan_model.pkl` on demand, returns eval metrics
  including 5-fold CV AUC). Everything else (`/`, `/assets/*`) is handled by the `StaticFiles` mount
  serving `frontend/dist`, registered at the very bottom of the file — keep it last, since Starlette
  matches routes in registration order and a mount at `/` would otherwise shadow routes defined below it.
- Model, profiles, the SHAP `TreeExplainer`, eval metrics, and the similarity index are cached in
  module-level globals (`_model_cache`, `_profiles_cache`, `_explainer_cache`, `_metrics_cache`,
  `_similarity_cache`), pre-built once at startup via a `lifespan` handler so the first
  `/api/explain`/`/api/counterfactuals`/`/api/similar` call isn't slow. `GET /api/train` calls
  `_reset_caches()` after overwriting `model/loan_model.pkl`, so the next request rebuilds them from
  the freshly trained model.
- CORS is wide open (`allow_origins=["*"]`) — fine for this local demo, don't carry that pattern
  into anything exposed beyond localhost.

### Frontend (`frontend/`) specifics
- React 19 + TypeScript + Vite, no router (single view, all navigation is in-page state). Key files:
  `src/types.ts` (interfaces mirroring every API response shape — keep in sync with `server.py`'s
  Pydantic models/return dicts by hand, there's no shared schema), `src/api.ts` (typed fetch wrapper;
  every call can throw `ApiError` — never call `fetch` directly from a component), `src/hooks/
  useAsyncData.ts` (the loading/error/retry lifecycle every data-fetching component uses),
  `src/data/*.ts` (feature labels, reason-sentence templates, role framing — ported 1:1 from the old
  inline JS), `src/components/levels/Level{0,1,2,3}.tsx` (one component per HCXAI level),
  `src/App.tsx` (owns all cross-cutting state: `selectedId`, `activeLevel`, `role`, `originalResult`,
  `whatifData` — what-if application always rebuilds from `selectedProfile.features`, never stacks on
  top of a previous what-if, matching the original behavior).
- Every async call goes through `useAsyncData` or a local `try/catch` that sets an error string shown
  via `ErrorBanner` (with a retry button) — there is no code path where a failed request just leaves
  a skeleton spinning forever. If you add a new data-fetching component, use `useAsyncData` rather
  than a bare `useEffect`, or you'll reintroduce that exact regression.
- Fonts (Fraunces, IBM Plex Sans, IBM Plex Mono) are self-hosted via `@fontsource/*` npm packages, not
  loaded from Google Fonts — don't add a CDN `<link>` back in, it was deliberately removed so the app
  doesn't depend on an external network reachability for its own UI to render.
- `vite.config.ts` proxies `/api` to `http://127.0.0.1:8502` in dev — if the backend port changes,
  update it there too.

## HCXAI principle coverage (audit as of this writing)

`principles_data.py` tags 8 principles onto Level 3 alone; not all are equally real yet. Delivered:
Feature Importance, Certainty/Confidence, Appropriately Simple, Interactive, Consistent, Case
Similarity/Dissimilarity, Adaptable (role switcher), Why This Explanation (contrastive one-liner in
Level 3), Controllable (canned scenarios + free-form single-feature editor). Also delivered, though
not (yet) tagged as level-specific principles in `principles_data.py` — both from the "The
Human-Centred in HCXAI" area's code list: **Novelty/Abnormality** (k-NN-distance-based flag, Level 1)
and **Types of Bias** (gender/age approval-rate snapshot, Model Overview panel). **Conversational**
is now real, not just fixed buttons: the "Hội thoại" card in Level 3 has a free-text question box
(`POST /api/ask`, see "LLM Q&A" below) backed by an actual LLM — open-ended natural-language dialogue,
not a canned menu. Partial: Traceable (shows dataset row #, train/test split membership, p_good —
but no full audit trail). Explicitly NOT implemented and not fixable by code alone: **User Knowledge** (no adaptation to the viewer's actual ML literacy),
**Mental Model** (no plain-language "how the model works overall" explainer), confidence
**calibration** (displayed probabilities aren't checked against empirical accuracy), and the entire
**"Design Aspects of HCXAI"** area (Involve Users and Stakeholders, Iterative Design,
Evaluation) — this demo has never been tested with real users; don't claim otherwise in front of an
academic audience. **User Scepticism** got a real fix: a fixed "AI suggestion, not a final decision"
caption (`.sceptic-note`) next to every confidence/status display, added specifically to counteract
the automation-bias risk of prominently displayed confidence percentages.

## Demo profile provenance

`data/profiles.json` profiles are **real rows from `data/german_credit.csv`**, not fabricated —
each has a `note` field citing its row index and confirming it falls in the **held-out test split**
(same `train_test_split(test_size=0.2, stratify=y, random_state=42)` used for training), so the model
has never seen these exact rows. They were selected by scoring every test-set row with the trained
model and picking a deliberate spread: 1 confidently approved, 1 confidently rejected, 1 sitting
exactly at the 0.500 decision boundary, 1 moderate-approve and 1 moderate-reject, plus diversity of
`purpose`/`job` across the five. If you replace or add a profile, keep it a real test-set row and
document the same way — a prior version of this file had 3 of 5 profiles hand-fabricated with no
selection rationale, which is exactly the kind of thing to avoid.

## Working in this repo
- `model/train.py` and `server.py`'s `/api/train` are two independent copies of the same training
  pipeline (hyperparameters, split, and evaluation metrics) that both write to
  `model/loan_model.pkl` — if you change one (feature engineering, encoding, hyperparameters), mirror
  the change in the other or they will silently diverge and whichever ran last wins.
- `data/german_credit.csv` categorical columns must match `CATEGORICAL_COLS` in both `model/train.py`
  and `server.py` — encoders are fit on these columns specifically and `encode_features` will raise
  if a profile in `data/profiles.json` contains a category value unseen during training.
- All user-facing copy is Vietnamese; keep new explanation text consistent with that (this is a demo
  of a Vietnamese bank loan-approval scenario).
