# Your Project's Title...
Your project's description...

## Environments
- Preview: https://main--{repo}--{owner}.aem.page/
- Live: https://main--{repo}--{owner}.aem.live/

## Documentation

Before using the aem-boilerplate, we recommend you to go through the documentation on [www.aem.live](https://www.aem.live/docs/), more specifically:
1. [AEM Authoring](https://www.aem.live/docs/aem-authoring)
2. [Universal Editor Tutorial](https://www.aem.live/developer/ue-tutorial)
3. [Component Model Definitions](https://www.aem.live/developer/component-model-definitions)
4. [Authoring Path Mapping](https://www.aem.live/developer/authoring-path-mapping)

## Prerequisites

- nodejs 20 or newer
- AEM Cloud Service release 2026.4 or newer

## Installation

```sh
npm i
```

## Linting

```sh
npm run lint
```

## Carousel

Add a Carousel block to a section, then add Carousel Slide items. Each slide can
contain an image and rich text (including links). Previous and Next buttons appear
when there is more than one slide; slides do not advance automatically.

The carousel's Tailwind classes live in `blocks/carousel/carousel.js`. Run
`npm run build:css` after changing them to regenerate its scoped stylesheet.
Run `npm run build:json` after changing the component models. A local example is
available at `/drafts/carousel-demo`.
