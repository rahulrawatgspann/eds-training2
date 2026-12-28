# Migrate the Data & Analytics Service Page

Migrate https://www.gspann.com/services/data-analytics into the project and make it match the original page in the preview. The page is in the existing **service-detail** page type, so it reuses that type's import setup and blocks you already have. No new layout is needed.

## What we know already

- **Page type:** service-detail. Its import setup and section mapping are built and proven on the Application Services & Modernization page.
- **Sections on the page, all built with blocks you already have:**
  - Hero with background image, heading, text and button (hero-service)
  - Blue section anchor bar (anchor-nav)
  - Capability tiles (cards-services)
  - Capability slides with arrows (carousel-service)
  - Technology categories with partner logos (cards-technology). You chose to reuse this block rather than the stats cards style.
  - Impact numbers (cards-stats)
  - Related resource cards (cards-resources)
  - Email signup band (email-signup)
  - Plain text: section labels, headings, the contact banner and the expert contact
- **Header and footer:** already migrated and shared by every page.
- **Known risk:** the technology section shows the AWS and Google Analytics logos. On the Application Services page those two logo files were too large, so they failed the preview check. Smaller copies are ready locally, but replacing them in AEM Assets is still waiting for your go-ahead.

## Decisions made

- Technology category cards use the existing **Technology cards** block.
- The optional integrations add-on stays off for now.

## Approach

1. **Record the block choice.** Note in the site plan that the technology category cards on this page (and on /services/quality-engineering, which uses the same layout) are Technology cards.
2. **Check the import mapping.** Confirm the service-detail mapping covers every section on this page, especially the logo grid where the same logo can appear in several categories. Adjust the import setup only if something is missing.
3. **Import the page.** Import only this page with the existing service-detail importer. The other 25 pages of this type are left alone.
4. **Check the content.** Compare the imported page with the source: every section, heading, logo, number and link is present and in order, and images are stored locally.
5. **Compare the preview with the original.** Fix block styling only where this page's content differs from the Application Services page, for example more logo categories or different counts. The header and footer stay as they are.
6. **Report back.** Say what was imported, what was fixed, and which logos need the AEM Assets replacement.

## Out of scope (needs your explicit request)

- Uploading or changing anything on AEM Author or AEM Assets, including the AWS and Google Analytics logo replacement.
- Previewing or publishing on Edge Delivery.
- Committing or pushing code.
- Migrating the other service, industry or solution pages.

## Checklist

- [ ] Record in the site plan that the data-analytics and quality-engineering technology category cards are Technology cards
- [ ] Check that the service-detail import mapping covers every section of /services/data-analytics
- [ ] Update the importer only if a section or the logo grid is missed
- [ ] Import /services/data-analytics only (leave other service-detail pages untouched)
- [ ] Check the imported content: all sections, logos, numbers and links present; images local
- [ ] Compare the preview with the original page section by section
- [ ] Fix block styling differences found on this page
- [ ] Confirm the header, footer and anchor bar render correctly on this page
- [ ] Run lint on any changed block code
- [ ] Report the results, the surfaces changed (local only), and the pending logo replacement in AEM Assets

Execution requires Execute mode.
