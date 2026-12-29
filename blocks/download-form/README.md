# download-form

Custom **custom** block. Purpose: Multi-field lead form (contact and gated white paper download) with an opt-in checkbox, submit button and consent text.

## Authoring (Document Authoring)

Model: `collection`

Repeating rows — one row per item. Each item: config rows (form action URL, submit label, consent richtext with privacy link) then one row per form field: label | name | type | placeholder | required | width.

## Supported variations

No variations.

## Universal Editor fields

- Content fields derived from the block's decorate contract.
- A separate `-item` model defines one repeated item.
