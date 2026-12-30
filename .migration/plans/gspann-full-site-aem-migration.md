# GSPANN.com Full-Site Migration Plan

## Overview
Migrate the whole of **https://www.gspann.com/** to AEM Edge Delivery Services. The project uses Universal Editor, with content on AEM Author. The work follows the site catalog. Every page template gets a full page analysis, and blocks are built with several variations (for example hero, cards, columns and tabs styles) so authors can reuse them.

**Your choices:** whole-site scope, and both optional add-ons enabled.

> **Status: approved and ready, but nothing has started yet.** This chat is still in **Plan mode**, where I can only read and plan. Typing "go ahead" in Plan mode only updates this plan, so no migration work has run yet.
>
> **To start, do one of the following:**
> - Press **Execute plan**, next to the chat input. This runs this plan straight away.
> - Or click the **Plan mode** toggle (the lightbulb) in the chat input. It switches to **Execute mode** (the wand). Then send "go ahead".
>
> I'll then begin with Phase 0, turning on the add-ons, and go straight on to scoping the site.

## Current State
- The project is set up for Universal Editor, with an AEM Author content source.
- The boilerplate blocks exist: cards, columns, footer, fragment, header, hero and quote.
- A Tailwind setup was committed earlier. Global styles will be reconciled with the design migration.
- No site catalog or scoping results exist yet, so scoping has to run first.

## Approach

### Phase 0: Enable add-ons
- Turn on the modern web best-practices add-on and the Edge Delivery block-skills add-on in the project settings. They become available on your next message, and then scoping starts.

### Phase 1: Site scoping and template discovery
- Find every URL from the sitemap, or by crawling if there is no sitemap.
- Analyse each page and group similar pages into templates. Likely templates include home, service and solution, industry, insights or blog article, case study, careers, about and contact.
- Catalog every block instance across all pages, grouped by visual and structural similarity.
- Review the scoping results: classify unknown blocks, merge near-duplicate variants and split templates that diverge.
- Progress shows under **Project → Planning**. The scope report can be downloaded once scoping has finished.

### Phase 2: Page analysis for each template
- Run a full analysis on one or more representative pages per template:
  - Section boundaries, section styles and background treatment
  - Block versus default-content decisions
  - Block variant identification, reusing an existing variant when one is at least 80% similar
  - Desktop and mobile screenshots and cleaned HTML for reference
- Record the mapping from DOM selectors to blocks for each template.

### Phase 3: Block library with multiple variations
- Map each cataloged block to a library block (hero, cards, columns, tabs, accordion, carousel, quote, and so on) or create a custom block.
- Build every block with its variants as separate styles. Expected variants include:
  - **Hero:** full-bleed image, video background, split text and image, compact banner
  - **Cards:** image cards, icon cards, stat or metric cards, insight or article teasers, logo grid
  - **Columns:** two and three columns, image-left and image-right, with a CTA
  - **Carousel and testimonials:** client logos, testimonial quotes, case-study slider
  - **Tabs and accordion:** services, FAQs
  - **CTA and contact banners**
- Define a Universal Editor model, definition and filter for each block, then validate the models.
- Lint all block code.

### Phase 4: Import infrastructure
- Write a cleanup and section transformer plus a parser for each block variant.
- Write an import script for each template, and validate it against the template's sample page.

### Phase 5: Content import
- Bulk-import all pages per template.
- Score the imported pages against the original site and put divergent pages through the fix loop.

### Phase 6: Header, footer and design
- Migrate the navigation, including any mega menu, on desktop and mobile.
- Migrate the footer.
- Extract site-wide design tokens (colours, typography, spacing) and style each block variant from the source's exact styles.
- Visually compare the pages and blocks against gspann.com.

### Phase 7: Integrations and final QA
- Wire up the consent manager, analytics and tag manager. They stay consent-gated and switched off until the site goes live.
- Check accessibility (heading order, alt text) and performance.

## Checklist
- [ ] Press **Execute plan**, or switch the lightbulb toggle to Execute mode and send "go ahead" (only you can do this)
- [ ] Enable the two add-ons (modern web guidance, Edge Delivery block skills)
- [ ] Find all gspann.com URLs (sitemap or crawl)
- [ ] Run the site scope: analyse pages, group templates, catalog blocks
- [ ] Review the scoping results: resolve unknown blocks, merge or split variants and templates
- [ ] Run a full page analysis on representative pages for every template
- [ ] Name the block variants (reuse if at least 80% similar) and record the authoring decisions
- [ ] Add the block and section mappings to the page templates
- [ ] Generate the block library with multiple variants per block (hero, cards, columns, carousel, tabs, accordion, CTA, custom)
- [ ] Create and validate the Universal Editor models, definitions and filters for each block; rebuild the model JSON and lint
- [ ] Write the import transformers and per-variant parsers
- [ ] Write and bundle an import script for each template
- [ ] Bulk-import all pages
- [ ] Validate the imported pages and fix the divergent ones
- [ ] Migrate the header and navigation (desktop, mobile, mega menu)
- [ ] Migrate the footer
- [ ] Extract design tokens and style every block variant
- [ ] Visually compare pages and blocks with the original site
- [ ] Set up integrations (consent-gated, off until launch)
- [ ] Final accessibility, performance and lint check
- [ ] Summarise what changed: local workspace only. Nothing goes to AEM Author, preview or live unless you ask.

## Notes
- All content and code changes stay local. Nothing is uploaded, previewed or published unless you ask for it.
- The page paths will match gspann.com's URL paths.
- Large sites are imported template by template to keep the work manageable.
- I'll check in after scoping so you can review the templates and blocks found before any blocks are built.
