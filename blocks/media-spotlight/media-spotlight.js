const DARK = ['dark-blue', 'black'];

const BACKGROUNDS = {
  white: 'bg-white text-[#222222]',
  'light-gray': 'bg-[#f4f6f8] text-[#222222]',
  'dark-blue': 'bg-[#202b38] text-white',
  'light-blue': 'bg-[#eaf4ff] text-[#222222]',
  black: 'bg-black text-white',
};

const HEADING = '[&_:is(h1,h2,h3)]:mb-5 [&_:is(h1,h2,h3)]:mt-0';
const DESCRIPTION = '[&_p]:mb-6 [&_p]:mt-0 [&_p]:leading-[1.7]';
const MEDIA = 'w-full min-w-0 overflow-hidden rounded-xl';
const LAYOUT = 'mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-6 min-[769px]:grid-cols-2 min-[769px]:gap-12';
const CTA = 'inline-flex w-fit cursor-pointer items-center justify-center rounded px-7 py-3 font-semibold no-underline hover:no-underline';

/* Get a row by index. */
function getRow(block, index) {
  return block.children[index] || null;
}

/* Get plain text from a row. */
function getRowText(block, index) {
  return getRow(block, index)?.textContent?.trim() || '';
}

/* Get HTML content from a row. */
function getRowHTML(block, index) {
  return getRow(block, index)?.firstElementChild?.innerHTML?.trim() || '';
}

/* Get link URL from a row (anchor or plain text URL). */
function getRowLink(block, index) {
  const row = getRow(block, index);
  if (!row) return '';
  return row.querySelector('a')?.getAttribute('href')?.trim() || row.textContent.trim();
}

/* Get picture from a row. */
function getRowImage(block, index) {
  return getRow(block, index)?.querySelector('picture')?.cloneNode(true) || null;
}

/* Create rich text content. */
function createContent(html, className) {
  if (!html) return null;
  const element = document.createElement('div');
  element.className = className;
  element.innerHTML = html;
  return element;
}

/* Create CTA button. */
function createCTA(text, url, className) {
  if (!text?.trim() || !url?.trim()) return null;
  const link = document.createElement('a');
  link.className = `${CTA} ${className}`;
  link.href = url.trim();
  link.textContent = text.trim();
  return link;
}

/* Create media container. */
function createMedia(picture) {
  const media = document.createElement('div');
  media.className = MEDIA;
  if (picture) {
    picture.classList.add('block', 'w-full');
    picture.querySelector('img')?.classList.add('block', 'h-auto', 'w-full', 'object-cover');
    media.append(picture);
  }
  return media;
}

/* Create heading and description container. */
function createCopy(heading, description) {
  const copy = document.createElement('div');
  copy.className = 'min-w-0';
  const headingElement = createContent(heading, HEADING);
  const descriptionElement = createContent(description, DESCRIPTION);
  if (headingElement) copy.append(headingElement);
  if (descriptionElement) copy.append(descriptionElement);
  return copy;
}

/* Render Image Showcase. */
function renderImageVariant(block, fields, dark) {
  const layout = document.createElement('div');
  layout.className = LAYOUT;

  const media = createMedia(fields.image);
  const copy = createCopy(fields.imageHeading, fields.imageDescription);
  const cta = createCTA(
    fields.imageCtaText,
    fields.imageCtaUrl,
    dark
      ? 'bg-white text-[#075da8] hover:bg-[#e5e5e5] hover:text-[#075da8]'
      : 'bg-[#005eb8] text-white hover:bg-[#004b93] hover:text-white',
  );
  if (cta) copy.append(cta);

  layout.append(media, copy);
  block.append(layout);
}

/* Render Video Showcase. */
function renderVideoVariant(block, fields) {
  const layout = document.createElement('div');
  layout.className = LAYOUT;

  const media = document.createElement('div');
  media.className = MEDIA;

  const videoUrl = fields.videoUrl?.trim();

  if (videoUrl) {
    if (/\.mp4(?:$|\?)/i.test(videoUrl)) {
      const video = document.createElement('video');
      video.className = 'block aspect-video h-auto w-full rounded-xl bg-black';
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';

      const poster = fields.posterImage?.querySelector('img');
      if (poster?.src) video.poster = poster.src;

      const source = document.createElement('source');
      source.src = videoUrl;
      source.type = 'video/mp4';

      video.append(source);
      media.append(video);
    } else {
      const iframe = document.createElement('iframe');
      iframe.className = 'block aspect-video h-auto min-h-[220px] w-full rounded-xl border-0 bg-black min-[769px]:min-h-[300px]';
      iframe.src = videoUrl;
      iframe.title = 'Media Spotlight Video';
      iframe.allow = 'fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      media.append(iframe);
    }
  } else if (fields.posterImage) {
    fields.posterImage.classList.add('block', 'w-full');
    fields.posterImage.querySelector('img')?.classList.add('block', 'h-auto', 'w-full', 'object-cover');
    media.append(fields.posterImage);
  }

  const copy = createCopy(fields.videoHeading, fields.videoDescription);

  if (fields.playButtonLabel && videoUrl) {
    const link = document.createElement('a');
    link.className = `${CTA} gap-2 bg-[#005eb8] text-white hover:bg-[#004b93] hover:text-white before:text-[13px] before:content-['▶']`;
    link.href = videoUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = fields.playButtonLabel;
    copy.append(link);
  }

  layout.append(media, copy);
  block.append(layout);
}

/* Render Text Banner. */
function renderBannerVariant(block, fields) {
  const content = document.createElement('div');
  content.className = 'mx-auto max-w-[850px]';

  const heading = createContent(fields.bannerHeading, HEADING);
  const description = createContent(fields.bannerDescription, DESCRIPTION);
  if (heading) content.append(heading);
  if (description) content.append(description);

  const cta = createCTA(
    fields.bannerCtaText,
    fields.bannerCtaUrl,
    'mt-5 bg-[#c8102e] text-white hover:bg-[#a00d25] hover:text-white',
  );
  if (cta) content.append(cta);

  block.append(content);
}

/* Main decoration function. */
export default function decorate(block) {
  // Read the selected variant.
  const variant = getRowText(block, 0).toLowerCase() || 'image';

  // Extract all authored fields before removing original rows.
  const fields = {
    // Image fields.
    image: getRowImage(block, 1),
    imageHeading: getRowHTML(block, 2),
    imageDescription: getRowHTML(block, 3),
    imageCtaText: getRowText(block, 4),
    imageCtaUrl: getRowLink(block, 5),

    // Video fields.
    videoUrl: getRowLink(block, 6) || getRowText(block, 6),
    posterImage: getRowImage(block, 7),
    videoHeading: getRowHTML(block, 8),
    videoDescription: getRowHTML(block, 9),
    playButtonLabel: getRowText(block, 10),

    // Banner fields.
    bannerHeading: getRowHTML(block, 11),
    bannerDescription: getRowHTML(block, 12),
    bannerCtaText: getRowText(block, 13),
    bannerCtaUrl: getRowLink(block, 14),

    // Shared field.
    backgroundColor: getRowText(block, 15).toLowerCase(),
  };

  // Remove original authored rows.
  block.replaceChildren();

  // Apply layout, variant and background classes.
  const isBanner = variant === 'banner';
  block.classList.add(
    ...'box-border w-full rounded-xl'.split(' '),
    ...(isBanner
      ? 'px-5 py-11 text-center min-[769px]:px-8 min-[769px]:py-[72px]'
      : 'px-5 py-8 min-[769px]:px-6 min-[769px]:py-[100px]').split(' '),
    ...(BACKGROUNDS[fields.backgroundColor] || BACKGROUNDS.white).split(' '),
  );
  block.dataset.variant = variant;

  const dark = DARK.includes(fields.backgroundColor);

  // Render selected variant.
  switch (variant) {
    case 'image':
      renderImageVariant(block, fields, dark);
      break;
    case 'video':
      renderVideoVariant(block, fields);
      break;
    case 'banner':
      renderBannerVariant(block, fields);
      break;
    default:
      block.textContent = `Unsupported Media Spotlight variant: ${variant}`;
  }
}
