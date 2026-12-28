# Migrate the DevOps Service Page

Migrate https://www.gspann.com/services/devops into the project and make it match the original page in the preview. The site plan already puts this page in the **service-detail** page type, so it reuses the same import setup and blocks as the Application Services and Data & Analytics pages. No new layout or block is expected.

**Status:** the plan is ready to run, but I can't start while planning mode is on. Switch to Execute mode and I'll begin with the first checklist item.

## What we know already

- **Page type:** service-detail, which already has an import setup. It has been used on two pages, most recently Data & Analytics, which matched its original page height within 10px.
- **Sections on the page, all with existing blocks:**
  - Blue section anchor bar: Capabilities, Platforms, Impact, Insights, Contact (anchor-nav)
  - Hero with background image, heading, text and "Talk to an Expert" button (hero-service)
  - 7 capability tiles with "Learn More" links (cards-services)
  - Capability slides with arrows, key capabilities list and two numbers (carousel-service)
  - 7 technology categories with partner logos (cards-technology)
  - Dark email signup band (email-signup)
  - 4 impact numbers; three link to a case study and "18+ Years" has no link (cards-stats, which now supports optional links)
  - Insight cards with arrows (cards-resources)
  - Leadership card for Amit Kumar (shared profile-card styling)
- **Header and footer:** already migrated and shared.
- **Small differences from the pages done so far:**
  - **Logo sliders:** each technology category shows a few logos with small page dots under them, so the original pages through the logos. I'll check whether the original hides some logos until the dots are clicked. If it does, I'll make sure every logo is imported and the card shows them the same way.
  - **Some categories have only one or two logos,** for example AI and AIOps. The card must still look right.
  - **Stat number suffixes vary:** "80 %", "90 to 7 %" and "18 + Years".

## Approach

1. **Add the page to the import list.** Add /services/devops to the service-detail URL list and run only this page.
2. **Import the page.** Use the existing service-detail importer. The other service pages are left as they are.
3. **Check the content.** Compare the imported page with the original: all sections, the 7 capability tiles, every partner logo in all 7 categories, the 4 numbers and their links, the insight cards and the leadership card. Images are referenced from the source image service, as on the other service pages.
4. **Fix the importer only if something is missed.** The most likely gap is logos hidden behind the page dots. Any fix must keep the two migrated pages' output unchanged.
5. **Compare the preview with the original** at desktop (1440px) and mobile (375px), section by section. Fix styling only where this page differs, such as the logo dots, short categories or stat suffixes. Re-check the two migrated service pages after any shared change.
6. **Check quality.** The header, footer and anchor bar render, and lint passes on any changed code.
7. **Report back.** Say what was imported and fixed, which surfaces changed (local only), and list any SVG logos over Edge Delivery's 40 KB limit. Those would block a later AEM Author preview and would need your explicit go-ahead to replace in AEM Assets.

## Out of scope (needs your explicit request)

- Creating or changing this page or any logos on AEM Author or AEM Assets.
- Previewing or publishing on Edge Delivery.
- Committing or pushing code.
- Migrating other service, industry or solution pages.
- The pending AWS and Datadog logo replacement for the Application Services page.

## Checklist

- [ ] Add /services/devops to the service-detail import list and a single-page run list
- [ ] Import /services/devops only
- [ ] Check the imported content: 7 capability tiles, carousel slides, all logos in 7 technology categories, 4 numbers with 3 case study links, insight cards, leadership card
- [ ] Check whether the original's technology cards hide logos behind page dots, and confirm every logo is imported
- [ ] Update the importer only if content is missed, keeping the two migrated pages' output unchanged
- [ ] Compare the preview with the original at 1440px, section by section
- [ ] Compare the preview with the original at 375px
- [ ] Fix styling differences found on this page (logo dots, short categories, stat suffixes)
- [ ] Re-check the Application Services and Data & Analytics pages after any shared change
- [ ] Confirm the header, footer and anchor bar render on this page
- [ ] Run lint on any changed code
- [ ] List any SVG logos on this page over the 40 KB preview limit
- [ ] Report results and surfaces changed (local only)

Execution requires Execute mode.
