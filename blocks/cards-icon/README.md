# cards-icon

Custom **cards** block. Purpose: Feature / benefit grids made of an icon, a title and a short description; also service tiles that link to detail pages.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: One row per card: cell 1 = small icon (SVG/image), cell 2 = heading + description (+ optional short highlighted note). Optional cell 3 / link in the text = destination; with tile-arrow the whole tile becomes the link and shows an arrow..

## Supported variations

| Variation | Option class |
| --- | --- |
| Tile Arrow | `tile-arrow` |
| Icon Top Centred | `icon-top-centred` |

## Universal Editor fields

- Content fields derived from the block's decorate contract.
- `classes` select for options: Tile Arrow, Icon Top Centred.
