# Feature Map

Where each user-facing feature lives and what state it is in. Architecture and patterns are in `CLAUDE.md`; this file answers "where is X?" and "is X built?".

Status: **shipped** works end to end, **partial** works but has a known gap, **stub** UI exists with no behavior behind it, **not built** has no frontend yet but nothing blocks it, **blocked** waits on the backend (`/home/bash/Dev/breadmachine`).

## Recipes

| Feature | Status | Entry points | Notes |
|---|---|---|---|
| Browse and search recipes | shipped | `RecipeExplorer`, `RecipeCard`, `RecipeDrawer`, `Hooks/useRecipeFilter.ts` | Search covers title, description, ingredients, instructions and tags. Mobile uses the drawer, desktop an inline panel. The drawer is portaled to `<body>` because `#main-content` has a `view-transition-name` (a stacking context), which put it under the fixed header. It locks page scrolling while open. |
| Recipe detail view | shipped | `RecipeDetailView`, `Utility/groupByPhase.ts`, `Utility/formatRecipeMeta.ts` | Unit toggle (g / cups) and yeast toggle live here. |
| Shareable recipe link | shipped | `Hooks/useSyncRecipeUrl.ts`, route `/tab/recipes/:id` | Resolved from the already-fetched list in `RecipeContext`, not from `GET /api/recipes/{id}`. |
| Share or copy a recipe link | shipped | `ShareLinkButton`, `Hooks/useShareLink.ts`, `Utility/shareLink.ts` | Button beside the recipe title (icon-only on phones, with a toast when copied), so the link can be sent from the installed app, which has no address bar. Opens the share sheet where `navigator.share` exists (phones, some desktop browsers), copies elsewhere, and shows a selectable link if copying fails (e.g. plain http). Shown in the recipe explorer only (`shareable` prop on `RecipeDetailView`), not on the scaler, whose recipe is a scaled copy. Pasted links unfurl with the recipe title and description (see Link previews). |
| Dry yeast to sourdough conversion | shipped | `YeastToggle`, `Hooks/useConvertYeast.ts`, `Utility/ingredientMatchers.ts` | Toggle only appears when the recipe has water and yeast or starter. Name matching is substring-based. |
| Unit display (g, cups, tbsp, tsp) | shipped | `UnitToggle`, `Utility/formatIngredientDisplay.ts`, `Utility/constants.ts` | All displayed quantities go through this pipeline. |
| Tag filter UI | not built | `Hooks/useRecipeFilter.ts` | Tags feed text search only. No filter-by-tag UI exists. |
| Edit recipe | blocked | none | Backend has no update endpoint. |
| Delete recipe | not built | none | Backend `DELETE /api/recipes/{id}` works and checks ownership; no UI calls it. |

## Tools (`/tab`)

| Feature | Status | Entry points | Notes |
|---|---|---|---|
| Scale recipe by dough weight | shipped | `ScaleBreadRecipe`, `Utility/scaleRecipe.ts` | Runs fully client-side, so it works offline. |
| Save scaled recipe as PDF | partial | `ScaleBreadRecipe` | Uses `window.print()`; there is no generated PDF. |
| Water temperature calculator | shipped | `CalcDoughTemp` | |
| Scheduler | stub | `RecipeSchedule`, `Calendar`, `Hooks/UseSelectedMonth.ts` | Owner only. Recipe picker and month calendar render; clicking a day only logs to the console. Nothing is computed or saved. |
| Add recipe by pasting text | shipped | `CopyPasteInputForm`, `RecipePreviewModal`, `Hooks/useParseRecipe.ts`, `Hooks/UseCreateRecipe.ts` | Owner only. Parse, review and edit in the modal, then save. "Enter manually" is the fallback when parsing fails. |
| Parse confidence score | partial | `RecipePreviewModal` | Score is the backend's naive heuristic. |

## Blog

| Feature | Status | Entry points | Notes |
|---|---|---|---|
| Read posts | shipped | `BlogList`, `BlogPost`, `PostMeta`, `CategoryChips`, `Hooks/useFetchPosts.ts`, `Hooks/useFetchPost.ts`, `MarkdownBody` | Routes `/blog` and `/blog/:slug`. Filter chips (All, Bread, Tech) write `?category=` to the URL; an unknown value shows All. Markdown renders without raw HTML; the renderer is lazily loaded. |
| Write, edit and publish posts | shipped | `PostEditor`, `OwnerRoute`, `OwnerDrafts`, `PostOwnerActions`, `Hooks/useCreatePost.ts`, `useUpdatePost.ts`, `useDeletePost.ts`, `useFetchDrafts.ts`, `useEditablePost.ts` | Owner only: routes `/blog/new` and `/blog/:id/edit`, drafts section and edit and delete buttons on `/blog`. Category is required. Autosaves to `localStorage` (`Utility/postDraftStorage.ts`) and offers to restore. Gating hides the UI only; the backend enforces ownership. |

## Access and accounts

| Feature | Status | Entry points | Notes |
|---|---|---|---|
| Login (email, Google, GitHub) | shipped | `Login`, `Context/AuthProvider.tsx`, `firebase.ts` | New `signInWithPopup` calls must pass `browserPopupRedirectResolver` (see `docs/decisions.md`). |
| Owner-only tools | shipped | `Hooks/useIsOwner.ts`, `TabComponents/tab.tsx` | Scheduler and Add Recipe tabs render only when the user's uid equals `VITE_OWNER_UID`. |

## Site and app shell

| Feature | Status | Entry points | Notes |
|---|---|---|---|
| Landing page | shipped | `Landing`, `LandingShowcase`, `Utility/showcaseDough.ts`, `public/images/hero-*.webp` | Hero is a preloaded WebP `srcset`, with a primary CTA to `/tab`. Below it, a live mini scaler (loaves 1 to 4, dry yeast or sourdough) built on `scaleRecipe` and `useConvertYeast`, plus the Install App button when installing is possible. Link previews use `public/images/og-image.jpg`. |
| Learning flow | shipped | `LessonLayout`, `GetStarted`, `LearningStep`, `LearningStep/Step1`..`Step4`, `LearningFooter`, `Utility/firstBakeRecipe.ts` | Routes `/learn` and `/learning/step/:step`. Every lesson sits in `LessonLayout` (a lesson rail on wide screens, the lesson name as the page heading on lessons 1 to 4). The first-bake page lists its ingredients through `formatIngredientDisplay`, with the shared `UnitToggle`. |
| About page | shipped | `AboutMe` | |
| Not-found page | shipped | `NotFound`, catch-all `*` route in `App.tsx` | Client-side only: the server still answers unknown URLs with HTTP 200 until Caddy is changed. Adds `noindex` while shown. |
| Translations | shipped | `src/i18n/`, `src/i18n/locales/*.json` | en, es, fr, de, it, pt-BR, ja, zh-Hans. English loads eagerly, the rest lazily. New strings need an `id` and `defaultMessage`. |
| Responsive header and side menu | shipped | `Header`, `SideDrawer`, `Context/DrawerProvider.tsx`, `Constants/breakpoints.ts` | Header collapses at 1100px, mobile layout at 480px; the pixel values are duplicated in `header.css`. |
| Page transitions | shipped | `Components/ViewTransitionRouter`, `Utility/withViewTransitions.ts`, `Utility/routeSection.ts` | A 240 ms fade-and-rise of the page content through the View Transitions API; only `#main-content` is transitioned, so the header and page background never move, and the current nav link is underlined (`aria-current`). Skipped for reduced motion, for browsers without the API, and for moving between recipes on `/tab`. Every forward navigation also scrolls to the top (browser Back and Forward keep their place). |
| Install as app (PWA) | shipped | `vite.config.ts` (`VitePWA`), `Hooks/useInstallPrompt.ts`, `Hooks/useIosInstallPrompt.ts`, `IosInstallPrompt` | |
| Offline recipe viewing | shipped | `Utility/recipeCache.ts`, `Hooks/UseFetchRecipes.ts`, `Hooks/useOnlineStatus.ts`, `OfflineIndicator` | Last fetched list is cached in `localStorage`. Adding recipes needs a connection. |
| SEO files | shipped | `public/robots.txt`; backend `GET /sitemap.xml` | The sitemap is generated by the backend from the public pages and published posts. A new top-level route or learning step needs an entry in the backend's `publicSitemapPaths`. |
| Page titles | shipped | `Hooks/usePageTitle.ts`, `TabComponents/tabMessages.ts` | Every page except the landing page sets `<title> · The Bread Machine`; the landing page uses the default. New page-title strings are English-only until a translation pass. |
| Link previews (blog and recipes) | shipped | Backend `GET /api/preview/blog/{slug}` and `GET /api/preview/recipes/{id}`; Caddy `@previewBot` and `@recipePreviewBot` rules on gizmo | Link-preview bots (Discord, Slack, Twitter/X, Facebook and iMessage, LinkedIn, Telegram, WhatsApp) on `/blog/*` and `/tab/recipes/{id}` get a metadata page built per request: the post or recipe title, its summary or description (recipe descriptions cut to about 160 characters), and the site image. Humans and search engines get the app. The two Caddy rules repeat the bot list, so a new bot goes in both. |

## Known open issues

- Recipes saved with the old "Tbls" unit still have grams stored at 1x instead of 15x; only new and edited recipes are normalized. Needs a backfill script.
- Parse confidence is a naive heuristic, not a diff against the source text.
- The secondary button variant fails contrast and is still to be redesigned.
- French with the Install App button overflows the header between 1100px and about 1230px.
- `npm run i18n:extract` is unsafe until `en.json` is reconciled with the source: it rewrites unrelated `en.json` keys (changes `copyPasteInputForm.helper`, drops five `ingredientName.*` keys that are used dynamically), so add new keys to `en.json` by hand.
