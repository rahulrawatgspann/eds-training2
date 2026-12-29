# cards-partners

Custom **cards** block. Purpose: Technology partner category cards, each with a paged grid of partner logos (4 per view, dot pagination).

## Authoring (Document Authoring)

Model: `collection`

Repeating rows — one row per item. Each item: Flat list of items: a Category item (rich text heading + description) followed by Logo items (image, alt, optional link); logos group into the preceding category.

## Supported variations

No variations.

## Universal Editor fields

- Content fields derived from the block's decorate contract.
- A separate `-item` model defines one repeated item.
