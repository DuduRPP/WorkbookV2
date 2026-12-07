# UI/UX design guide

Status: proposed, pending approval with the slice 2 and 3 Paper designs. Revision 2 (draft). Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1) D1 and D3. Paper file: [WorkbookV2](https://app.paper.design/file/01M98QFKC8PCJRQZEJ6E79JK79).

## Visual direction and references

Mood: **Shibuya after rain**. A Tokyo Night-inspired indigo ground with blue and violet as the anchor accents, and cyan, mint, amber and pink as restrained sign-glow colors. XP and difficulty provide playful highlights while tables stay quiet and dense. Dark is the hero theme; the light variant draws on Tokyo Night Day.

Local references (read-only, in the main checkout at `C:\dev\WorkbookV2\inspirations\`):

| Trait | Reference | Applied to |
| --- | --- | --- |
| Mood: night streets, illuminated signs and reflections | `vibes/360_F_303254286_X3tXqqmRHAJnrdYfala1YLvuWkunvgII.jpg` (neon street) and `vibes/istockphoto-904453184-612x612.jpg` (tower at dusk) | Night-city atmosphere; the Tokyo Night palette is the user-selected color direction |
| Playful bold sign blocks: saturated color panels, big type | `vibes/images.jfif` (Dotonbori signs) | XP card, badge and stat-tile boldness, sticker shadow |
| Warm lantern glow, sakura pink on dark | `vibes/images (1).jfif` (izakaya lanterns) | Amber Medium badge, pink Hard badge, streak flame accent |
| Typography: tight heavy display over light muted labels | `ai-references/minimal-bookmark-list.webp` | Page headings, XP number, catalog hierarchy |
| Dense scannable rows: title with quiet source ID, right-aligned date | `ai-references/minimal-bookmark-list.webp` | Catalog table and mobile rows |
| Code surface: filename strip above syntax-highlighted block, copy control | `ai-references/nuxt-code-reference.webp` | Solution tabs and code panels |
| Current-page marker, constrained reading column, quiet inline code | `ai-references/localcan-docs.webp`, `nuxt-code-reference.webp` | Problem explanation, sidebar |
| Metrics first, then trend chart, then table | shadcn dashboard example (linked in `ai-references/README.md`) | Dashboard order |
| Compact filter row above results | LeetCode problemset (linked in `ai-references/README.md`) | Catalog filters |

## Foundations

| Element | Choice | Source |
| --- | --- | --- |
| Typography | Geist Variable (already installed via `@fontsource-variable/geist`) for UI and display. Geist Mono for code and IDs (add `@fontsource-variable/geist-mono`). Display 48/52 weight 800 tracking -0.03em. H1 32/36 800. H2 20/28 700. Body 16/26 400. Table and meta 14/20, tabular numerals. Caption 12/16 500, never below 12. | Paper tokens `--font-sans`, `--font-mono`. Proposed for `src/styles/global.css`. |
| Color, light | bg `#E1E2E7`, surface `#F0F1F5`, border `#B4B9CB`, text `#343B58`, muted `#4C5575`, primary `#34548A` (tint `#CBD7EE`), secondary `#0F6682`. Easy `#12A06B` on `#DDF5EB`, Medium `#B7791F` on `#FBEFD6`, Hard `#D6246E` on `#FCE3EE`. | Paper tokens `--color-*` |
| Color, dark | bg `#1A1B26`, surface `#24283B`, border `#414868`, text `#C0CAF5`, muted `#A9B1D6`, primary `#7AA2F7`, secondary `#7DCFFF`. Easy `#9ECE6A`, Medium `#E0AF68`, Hard `#F7768E`, each on a 16 percent tint of itself. | Paper tokens `--color-dark-*` |
| Theme | Light, dark, system, from Starlight's switcher. Map to Starlight variables (`--sl-color-*`) in `global.css`. | Starlight docs |
| Spacing and layout | 4px base: 4, 8, 12, 16, 24, 32, 48. Content max 1120px for catalog and dashboard, 720px reading column. Starlight sidebar stays at its default width. Breakpoints: 390 mobile, 768, 1280. | Paper tokens `--spacing-*` |
| Shape and depth | Radius 6 (badges, inputs), 12 (cards), 20 (hero XP card). 1px borders. One offset sticker shadow `0 3px 0` in the primary color on the XP card and the primary button only. No blur shadows. | Paper tokens `--radius-*` |
| Icons and imagery | Lucide (installed). 16px in rows, 20px in cards. No photos. Optional single decorative city-line SVG behind the dashboard hero. | `lucide-react` |

## Components and interactions

- **Difficulty badge.** Pill, 12px weight 600 uppercase tracking 0.04em, tint background, solid text color, small dot. Never color alone: the label always shows.
- **XP bar.** 12px tall, radius full, border 1px, blue fill with a segmented tick every 10 XP. Label "Level N" and "X XP to level N+1" in text, and `role="progressbar"` with values.
- **Catalog row.** Title (500) with Geist Mono source ID in muted, platform, difficulty badge, solved date right-aligned and tabular, solution count. Row hover surface tint, full row link, visible focus ring 2px secondary.
- **Filters.** Search input with `/` hint and three selects in one row, live result count, clear button. Distinct zero-match and empty-catalog messages. On mobile, filters stack in a collapsible row and rows become two-line items.
- **Solution tabs.** Tab list with roving focus, filename strip, copy button, code surface using Starlight's Expressive Code themed to this palette. No-JS fallback: all panels stacked with language labels.
- **Cards.** Platform and list cards with a count in display weight and a colored left rule per platform.
- **Charts.** Line and horizontal bars in secondary and primary. Always paired with an expandable data table.
- **Motion.** Fill and count-up on first view, 400ms ease-out. `prefers-reduced-motion` removes it.
- **States.** Empty, zero-match, no-JS, focus, hover, selected, disabled are covered in the slice test specs.

Screen-specific decisions live in each slice architecture.

## Design pass and verification

UI/UX Pro Max suggested a dense, dark coding dashboard with visible focus and reduced motion. Its sales-oriented layout and rejection of light mode do not fit the requirements; retain the catalog and dashboard layouts and both themes. Frontend direction: use the bookmark reference for dense rows, the code reference for solution panels, and night-street references for atmosphere. Verify contrast for each actual foreground/background pair in both themes before approval. The Paper file contains desktop and mobile light and dark layouts for dashboard, catalog, problem detail, and platform/list cards, plus catalog empty and no-match states. The desktop and mobile layouts were visually inspected; verify actual contrast and interaction states again in the implementation.
