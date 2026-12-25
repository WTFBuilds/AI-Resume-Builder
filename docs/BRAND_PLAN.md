# AIResume brand and product design plan

**Implemented locally • December 2026**

The [brand assets](../apps/web/public/brand/) include the [social preview](../apps/web/public/brand/social.png), [launch post](../apps/web/public/brand/launch-post.png) and [launch story](../apps/web/public/brand/launch-story.png). The pixel W follows the supplied reference. INVERTISPREP uses a typeset credit.

Give AIResume a distinctive document symbol, the dark textured finish and lime details of wtfbuilds, and the precision of a print editor. Let visitors see a real resume fit onto one page before they sign in. The first design review should show the homepage, sign-in, dashboard and editor side by side.

## 1. Brand and credits

| Role | Display | Placement |
| --- | --- | --- |
| Product | **AIResume** | Primary logo, all page titles, account and workspace surfaces |
| Maker | **wtfbuilds** | Original lowercase wordmark and pixel W, using the attached reference |
| Launch supporter | **INVERTISPREP** | A dedicated launch credit under the homepage hero, repeated in the footer and launch artwork |

Recommended two-column credit strip, set on a quiet graphite background with a hairline divider. The first line in each column is a caption. The second line holds the mark.

```text
LAUNCHED IN                     SUPPORTED BY
[W] wtfbuilds                   INVERTISPREP
```

Use **Launched in wtfbuilds · Supported by INVERTISPREP** as the compact reading order. This interprets “Launched in” as referring to wtfbuilds. Confirm the launch venue and approved capitalization before publishing. If “Launched in” refers to a campus or event, place its confirmed name there and retain “A wtfbuilds product” in the footer. Confirm approved logo files, URLs and attribution wording. Use a plain typeset INVERTISPREP credit until its official mark is supplied. Keep both names legible on mobile. Keep the credit outside the resume sheet, shared document content and exported PDF.

## 2. Visual identity

### The mark

Build a compact **page with a cursor**. The wtfbuilds image uses separate rounded white squares, two acid-lime squares, black grain and a white/gray wordmark. Borrow that rhythm for a new document silhouette.

- Sketch on a 24 × 24 grid. Make a folded upper-right corner, a strong left edge and two staggered text lines. Two vertically stacked lime squares form the cursor at the end of the last line. Test the silhouette in one color first.
- Set **AI** in near-white and **Resume** in cool silver on dark surfaces. On light backgrounds use ink and dark graphite. Use tight optical spacing so the name reads as one word. Reserve the lime for the cursor and primary action.
- Use a 28 px mark with a 20 px wordmark in navigation, a 22–24 px standalone mark in the editor, and a simplified 16 px favicon with fewer details. Give the standalone link the accessible name “AIResume home”. Keep at least half a mark of clear space.
- Review two sketches at 16, 24 and 64 px. Prefer the one that reads as a document at a glance. Verify distinction from the original W when both appear together.
- Deliver horizontal, compact and monochrome SVGs, light and dark variants, favicon, touch icon, and a 1200 × 630 social image. Store official partner assets separately and preserve their proportions. The attached screenshot guides the style. Request the original vector for final use.

### Palette and typography

Use a dark homepage, bright paper and a restrained graphite work surface. Preserve light, dark and system preferences in the workspace. Colors below are proposed design values inspired by the reference.

| Role | Dark | Light | Use |
| --- | --- | --- | --- |
| Canvas | `#101110` | `#FAFAF7` | Background |
| Surface | `#191B19` | `#FFFFFF` | Forms, navigation, dialogs |
| Raised | `#222522` | `#F1F3ED` | Hover, toolbar groups |
| Ink | `#FCFCFA` | `#141613` | Titles, body |
| Secondary | `#B3B5B0` | `#464B44` | Labels, descriptions |
| Muted | `#93968F` | `#62665F` | Timestamps and secondary hints |
| Divider | `#343734` | `#DEE2DA` | Quiet separators |
| Brand fill | `#C3F53C` | `#C3F53C` | Primary action, cursor |
| On brand | `#111210` | `#111210` | Primary button text and icons |
| Action text / focus | `#C3F53C` | `#406000` | Links, selected rows, keyboard focus |
| Selected fill | `#25311B` | `#EDF7D5` | Selection under text |

Introduce separate fill, on-fill, link, focus and selection tokens. The current primary button hardcodes white text. Change that pairing before the green-to-lime migration. Dark ink on the proposed lime measures 14.71:1, light-theme action text on raised surfaces 6.50:1. Check warning, disabled, hover and error states independently. Use a visible 2 px focus ring with a 2 px gap. Keep destructive actions red, overflow amber with a dashed red boundary, and saved states quiet with an icon and a label.

- **Headlines and logo** — Space Grotesk Bold, 64–76 px desktop, 38–44 px mobile, line height 1.04 and tracking around −0.045em. Adjust the wordmark by hand.
- **Interface** — Geist Sans, 14–16 px, weights 400/500/600. Body copy 17–18 px on marketing screens, 16 px for mobile form inputs. Use Geist Mono sparingly for the save time, zoom percentage and small technical captions.
- Self-host licensed WOFF2 files. Keep the existing embedded print fonts and the user's template colors independent of the workspace theme. A candidate can use a grayscale PDF inside a lime-accented workspace.
- Use a 4 px spacing scale, 8 px control corners, 12 px panels, 16 px large demo frame, 1 px borders, and a soft shadow under paper. Restrict fine grain to the marketing hero and launch imagery. Keep form surfaces flat and crisp.
- Use the existing Lucide icons at 16–18 px. Give every icon-only action a name and a tooltip. Reserve the double lime cursor for the logo, demo edit and occasional progress marker.

## 3. Homepage at /

**First screen.** At 1440 px, use a 1248 px centered container, a 72 px header, 48 px grid gap and a hero split near 43/57. Set the left copy on textured black. Let a white sheet in the actual editor dominate the right side. Under the hero, give the launch credits a full-width band. Aim to show the CTA, the sample header, the Tools line and the beginning of the credits at 1440 × 900.

```text
[mark] AIResume           Templates    Features    Pricing      Sign in   [Start free ↗]

                          [ Editor demo  ·  Classic ▾          Auto-fit · 1 page ]
Your best work,           [ Sections | Experience           |                   ]
on one page.              [          | Role                 |   ALEX MORGAN     ]
                          [          | Software Engineer    |   ─────────────    ]
Write in simple forms.    [          | Achievement          |   Experience      ]
Watch your resume fit     [          | [editable sample]    |   Projects        ]
as you type.              [          |                      |   Skills          ]
                          [          |                      |   Tools           ]
[Build my resume →]       [          |                      |                   ]
 Explore templates        [                  Try a sample edit                 ]

LAUNCHED IN    [wtfbuilds]             │   SUPPORTED BY    [INVERTISPREP]
```

### Homepage copy and interaction

1. **Header.** AIResume on the left. Templates, Features, Pricing in the middle. Sign in and Start free on the right. Signed-in visitors get Open dashboard. Use a compact menu below 768 px.
2. **Hero.** Headline “Your best work, on one page.” Set “one page.” in lime. Supporting copy “Turn your experience into a polished resume. Edit in simple forms, see every change live, and download a one-page PDF.” Primary “Build my resume” opens the existing Google flow. Secondary “Explore templates” goes to /templates. Show “Free during beta” once if still accurate.
3. **Real demo.** Seed a fictional candidate with a resume close to the bottom margin. Let visitors change one achievement or switch templates without signing in. Show the final Tools line settling onto the sheet and the existing auto-fit status. Offer Reset sample. Keep edits in memory, label the data “Sample resume”, and explain that the demo resets before users type. Use the shared renderer and page fitter. Give the font loader a stable reserved area. A static sample image and link to Templates serve as fallback.
4. **Launch credits.** Render the two approved names and roles below the demo in a single horizontal row. Stack the credits with equal space under 480 px. Include the same attribution in the marketing footer.
5. **Template gallery.** Heading “One resume, four layouts.” Show all four sheets with the same content. Classic for a traditional hierarchy, Modern for a clean sans serif, Compact Two-Column for a skills sidebar, Minimal ATS for a simple reading order. Selecting “Use this template” carries the slug through Google login into the new resume dialog. Load thumbnails on demand and use a readable expanded preview.
6. **Editing and export.** Show one close-up of the preview toolbar and a real before/after of a line spilling over. Heading “Keep the last line.” Explain spacing adjustments and the warning if the document still needs trimming. Include a short note that PDF text stays selectable. Use a static pair of images when reduced motion is preferred.
7. **Trust and pricing.** Answer “What happens if I write too much?”, “Can I switch templates later?”, “Who can see my resume?” and “What’s free?” Keep answers short, with links to accurate details. Finish with “Start with a template” and the product footer.

**Mobile.** At 390 px use 20 px gutters, two to three headline lines, a full-width primary CTA, a quiet templates link, then the full sample sheet with a single editable field above it. Keep the sheet legible with a tap-to-expand option. At tablet sizes stack the hero before columns become too narrow. Keep the credits as text when a partner mark would become illegible. Avoid loading four full embedded-font frames at first paint.

## 4. Make the rest of the product feel related

| Surface | Proposed changes | Acceptance check |
| --- | --- | --- |
| Features | Use three real product moments: reorder sections, check page fit, restore a prior version. Pair each with one sentence. | Screens show current controls and realistic data. |
| Templates | Larger previews, template name and fit/use-case label, clear Use template action. Show the selected layout in the creation dialog. | All four choices survive sign-in and direct dashboard entry. |
| Pricing | Lead with the current beta offer and verified limits. Separate upcoming features from available features. | Match the dashboard, quota error, homepage and pricing copy. |
| Sign-in, sign-up, recovery | Center a restrained sign-in panel under the product mark. Show the Google button with its standard G. Use “Continue with Google” and clear retry states. | Keyboard, cancellation, cookies, and callback work on both themes. |
| Dashboard | Align search, recent resumes and New resume. Use small paper thumbnails, a quiet sidebar and one lime primary action. Empty state “Start your first resume” opens the picker. | Search, tags, duplicate, archive, trash and restore stay easy to reach. |
| Editor | Keep the section list, structured form and stationary paper. Compact mark by Back, full-width form labels, tinted selected section, quiet save indicator. Give Download PDF the strongest accent. | Form scroll leaves the entire sheet visible. Changes to chrome never affect printed layout. |
| History, sharing, settings | Consistent drawer headings, labeled fields, keyboard focus, clear revoked links and confirmation for permanent actions. Put credits in the settings About area. | Users can identify their active document and undo or recover where supported. |
| Shared resume | Small read-only AIResume header outside the document. Keep the document first on phones. | No applicant details in link previews. No credits or branding printed into the resume. |
| Loading, errors, mobile | Match typography and spacing in skeletons, save conflicts, export warnings and unavailable links. Preserve the Edit / Preview switch. | No hidden actions, clipped menus, or jumping toolbar during a save. |

**Future AI interaction.** Once writing assistance ships, give one bullet a “Suggest rewrite” action. Show original and suggestion together, with Accept, Edit and Discard. Preserve facts and numbers, support undo, and rerun page fit. A future hero can demonstrate a user-approved rewrite and its effect on the page. Keep AI writing and ATS analysis labeled as upcoming until the shipped functionality is verified.

## 5. Brand language, assets and launch

- Prefer specific verbs: “Add experience”, “Preview template”, “Download PDF”. Use short feedback such as “Saved”, “Fits on one page” or “Trim about 3 lines to download”. Use the candidate's voice inside the document.
- Replace “gets you hired”, “parsed by every major ATS” and “byte-for-byte” with outcomes people can inspect. Verify history retention, account deletion and privacy promises before publication. The current pricing page says three resumes and the database enforces five active resumes. Decide the actual offer once and share its definition between UI and backend.
- Suggested page title “AIResume — One-page resume builder by wtfbuilds”. Suggested description “Build your resume in structured forms, see changes live, and export a one-page PDF with selectable text. Supported by INVERTISPREP.” Keep private editor titles generic.
- Prepare a light and dark logo kit, favicon, 180 px touch icon, 192/512 px app icons, 1200 × 630 social preview, 1080 × 1350 launch post and 1080 × 1920 story. Use a fictional resume for promotional screenshots. Put the headline and paper first, the launch lockup at the bottom.
- Launch post draft — “We built AIResume for the last line that always ends up on page two. Pick a template, add your experience, and watch the page fit as you type. Launched in wtfbuilds. Supported by INVERTISPREP.” Add the confirmed product URL at release.

## 6. Implementation order

| Pass | Work and code locations | Review milestone |
| --- | --- | --- |
| 1 · Direction | Confirm partner lockup, logo rights, domain, current offer and feature claims. Record baseline screens at 390, 1024 and 1440 px. Draw two logo studies and one hero composition. | Approve one logo, hero and credit placement together. |
| 2 · Foundation | Define semantic colors in `packages/ui/src/tokens.css` and `apps/web/src/app/globals.css`. Update button text, fields, cards, dialogs, focus rings and badges in `packages/ui/src`. Put one Logo, Wordmark and LaunchCredits in a shared brand folder. | Review both themes with real component states and a 16 px favicon. |
| 3 · Public site | Update `apps/web/src/app/(marketing)` and marketing nav, footer and preview frame. Reuse `packages/templates` for the demo. Build the hero, credit strip and gallery first. | Visitors can try an edit, select a layout and start a resume. |
| 4 · Workspace | Update `(auth)`, dashboard sidebar and dialogs, settings, editor controls, public share header and status feedback. Replace duplicated wordmarks in sidebar and share page. | Walk through login → create → edit → save → export → reopen on phone and desktop. |
| 5 · Release | Update `apps/web/public/favicon.svg`, app metadata and launch assets. Check approved partner credits, accessibility, performance, template exports and social previews. | Final sign-off with actual screenshots, page counts and keyboard walkthrough. |

Suggested effort for one developer with approved assets: 1 day for direction, 1–2 days for shared UI, 2–3 days for public pages and the demo, 2 days for the workspace, 1 day for verification. Allow extra time for partner approvals and any new AI functionality.

## 7. Release checklist

- [ ] Product name and mark agree across navigation, share, sign-in, dashboard, editor, browser icons and social previews. Confirm original wtfbuilds assets, InvertisPrep credit wording and destinations.
- [ ] Check 320, 390, 768, 1024, 1280, 1440 and 1920 px widths, both themes, keyboard-only use, reduced motion, 200% zoom and visible focus. Target at least 4.5:1 for normal text and 3:1 for essential controls.
- [ ] Verify the live sample with an easy fit, a one-line spill and an oversized draft. Verify template selection before and after Google consent. Confirm saved settings persist across reloads.
- [ ] Print all four templates on Letter and A4. Verify the page count, final text, wrapping and print colors. Check that partner marks, app backgrounds and controls stay outside the document.
- [ ] Run the project tests, type checks and production build. Check the production homepage for layout shifts and load the interactive demo after primary copy and actions are usable.
- [ ] After release, measure template selection, resume creation, first successful save, overflow resolution and first successful PDF. Use aggregate event counts without resume text, names, emails or share tokens. Establish a baseline before setting conversion targets.
