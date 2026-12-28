# gspann.com: discover all pages and layouts

## Goal
Find every page on https://gspann.com/ and group the pages into layouts (page templates). For each layout, list the blocks it uses. The result is a site plan and a scope report you can review before migrating more pages.

## Decisions (from your answers)
- **Add to the existing site plan:** keep the current "service-detail" layout (the App Modernization page) and its 11 block names, and add every other page and layout found.
- **Analyze all pages,** not a sample, so the page count per layout and the block lists are exact.

## Current state
- **Site plan:** has 1 page in 1 layout (service-detail), complete, with no scoping run in progress.
- **Already built for that page:** the header, footer, section bar and section styles. Later migrations can reuse these.
- **Still blocked:** the service page isn't on the Edge Delivery preview yet, because its AWS and Google Analytics logos are waiting to be uploaded to AEM Assets. This plan doesn't touch that.

## Approach
1. **Find every page.** Read the site's sitemap; if pages are missing from it, crawl the site's links. Count pages by section (services, industries, solutions, insights, about, careers links and so on) and by language.
2. **Clean up the URL list.**
   - Drop duplicates, redirects, file downloads and pages on other sites.
   - Leave out pages hosted on other GSPANN sites (careers.gspann.com, finalselect.gspann.com, contenthubgpt.com), as the header already does.
   - Note filtered or query-string listings (such as /insights?type=blog) as views of one listing page, not separate pages.
3. **Analyze every page** (screenshots and structure) and find the blocks on it.
4. **Group pages into layouts.**
   - Expected layouts:
     - service-detail, extended to the other service pages
     - industry pages
     - solution or product pages
     - the insights listing and the articles or case studies under it
     - About, Contact, legal pages, the home page
   - The final groups come from the analysis, not from this guess.
5. **Name the blocks.**
   - Map each block to the existing block library and to the blocks already built (hero-service, cards-services, carousel-service, cards-technology, cards-stats, cards-resources, email-signup, anchor-nav).
   - Mark genuinely new blocks as new.
6. **Review the results.** Flag layouts that look like they should be split or merged, and anything that couldn't be classified, and ask you about them.
7. **Hand over the report.** When scoping finishes, the site plan report is downloadable from the Planning view.

## What you'll get
- The total page count, and the number of pages in each layout.
- A layout list with one sample page per layout and the blocks each layout uses.
- Which blocks already exist, which can reuse existing code, and which are new.
- Pages that couldn't be loaded or analyzed, and why.
- The downloadable site plan report.

## What this does not do
- Doesn't migrate, import or restyle any page.
- Doesn't change AEM Author, AEM Assets, Document Authoring, the Edge Delivery preview or live.
- Doesn't commit or push anything.

## Risks and notes
- **Time:** gspann.com may have hundreds of pages (mostly insights articles), so analyzing every page will take a while.
- **Bot protection:** some pages may be blocked; failures will be listed and retried rather than skipped silently.
- **Missing pages:** pages that are only reachable through search or forms may not be found.

## Checklist
- [ ] Find all page URLs from the sitemap, and crawl links if the sitemap is incomplete
- [ ] Filter out duplicates, redirects, downloads, other GSPANN sites and filtered listing views
- [ ] Report the page count by section and language before analysis starts
- [ ] Analyze every discovered page (screenshots and block detection)
- [ ] Group pages into layouts, keeping the existing service-detail layout and block names
- [ ] Map blocks to the existing library and the blocks already built; mark new ones
- [ ] Review the results: layouts to split or merge, unclassified blocks, failed pages
- [ ] Confirm scoping finished, then share the site plan report download link
- [ ] Summarize: layouts, pages per layout, sample page per layout, reused vs. new blocks

*Running this requires leaving plan mode.*
