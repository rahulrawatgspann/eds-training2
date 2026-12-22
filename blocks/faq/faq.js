const CONFETTI_COLORS = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#9b59b6', '#ff8c42'];

const ITEM = 'faq-item relative overflow-visible rounded-[10px] border border-solid border-[#e3eaf0] bg-white shadow-[0_3px_12px_rgb(22_76_112/5%)] transition-[border-color,box-shadow] duration-[250ms] motion-reduce:transition-none hover:border-[#b9cbd8] hover:shadow-[0_6px_20px_rgb(22_76_112/9%)] data-[open=true]:border-[#e5b7bf] data-[open=true]:shadow-[0_5px_18px_rgb(196_61_80/8%)] min-[601px]:rounded-[14px]';

const QUESTION = 'faq-question group m-0 flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-3 overflow-visible whitespace-normal rounded-[inherit] border-0 bg-transparent p-[18px] text-left text-[#164c70] [font:inherit] [text-overflow:clip] transition-colors duration-[250ms] motion-reduce:transition-none hover:bg-transparent aria-[expanded=true]:rounded-b-none aria-[expanded=true]:bg-[#fff8f8] aria-[expanded=true]:text-[#c43d50] focus-visible:relative focus-visible:z-[1] focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-[#164c70] min-[601px]:min-h-[78px] min-[601px]:gap-5 min-[601px]:px-[26px] min-[601px]:py-[22px]';

const ICON = 'relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#edf3f7] transition-colors duration-[250ms] motion-reduce:transition-none group-aria-[expanded=true]:bg-[#c43d50] min-[601px]:h-8 min-[601px]:w-8';
const BAR = 'absolute h-0.5 w-3 rounded-sm bg-[#164c70] transition-[transform,background-color] duration-[250ms] motion-reduce:transition-none group-aria-[expanded=true]:bg-white';

const ANSWER = 'faq-answer px-[18px] pb-5 text-sm leading-[1.85] text-[#536774] min-[601px]:px-[26px] min-[601px]:pb-6 min-[601px]:text-[15px]';
const ANSWER_CONTENT = 'border-0 border-t border-solid border-[#edf0f3] pt-[18px] [&_p]:mb-3 [&_p]:mt-0 [&_p:last-child]:mb-0 [&_:is(ul,ol)]:my-3 [&_:is(ul,ol)]:pl-6 [&_li]:mb-2 [&_a]:text-[#c43d50] [&_a]:underline [&_a]:underline-offset-[3px] [&_a:hover]:text-[#164c70]';

function getFieldContent(row) {
  return row?.firstElementChild || row;
}

function appendAuthoredContent(target, source) {
  if (!source) return;

  const content = getFieldContent(source);

  [...content.childNodes].forEach((node) => {
    target.append(node.cloneNode(true));
  });
}

/**
 * Reads repeated FAQ entries.
 *
 * Expected structure:
 * <div>
 *   <div>
 *     <hr>
 *     <p>Question 1</p>
 *     <p>Answer 1</p>
 *     <hr>
 *     <p>Question 2</p>
 *     <p>Answer 2</p>
 *     <hr>
 *   </div>
 * </div>
 */
function getFaqEntries(field) {
  if (!field) return [];

  const container = getFieldContent(field);
  const groups = [];
  let currentGroup = [];

  [...container.children].forEach((child) => {
    if (child.tagName === 'HR') {
      if (currentGroup.length) groups.push(currentGroup);
      currentGroup = [];
    } else {
      currentGroup.push(child);
    }
  });

  if (currentGroup.length) groups.push(currentGroup);

  return groups.map((group) => ({
    question: group[0]?.textContent.trim() || '',
    answerElements: group.slice(1),
  })).filter((entry) => entry.question && entry.answerElements.length);
}

/* Confetti celebration, drawn with the Web Animations API (no CSS keyframes needed). */
function triggerConfetti(item) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  item.querySelector('.faq-confetti-layer')?.remove();

  const layer = document.createElement('div');
  layer.className = 'faq-confetti-layer pointer-events-none absolute inset-0 z-[5] overflow-visible';
  layer.setAttribute('aria-hidden', 'true');

  const total = 18;
  const animations = [];

  for (let i = 0; i < total; i += 1) {
    const particle = document.createElement('span');
    particle.className = `absolute left-1/2 top-[35px] opacity-0 ${i % 2 ? 'h-1.5 w-1.5 rounded-full' : 'h-3 w-2 rounded-sm'}`;
    particle.style.backgroundColor = CONFETTI_COLORS[i % CONFETTI_COLORS.length];

    const angle = (Math.PI * 2 * i) / total;
    const distance = 45 + Math.random() * 65;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance - 20;
    const rotation = Math.random() * 720 - 360;

    layer.append(particle);

    animations.push(particle.animate([
      { opacity: 1, transform: 'translate(-50%, -50%) scale(0) rotate(0deg)' },
      { opacity: 1, transform: 'translate(-50%, -50%) scale(1.2) rotate(90deg)', offset: 0.2 },
      {
        opacity: 0,
        transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(0.5) rotate(${rotation}deg)`,
      },
    ], { duration: 850, easing: 'ease-out', fill: 'forwards' }));
  }

  item.append(layer);

  Promise.all(animations.map((animation) => animation.finished))
    .then(() => layer.remove())
    .catch(() => layer.remove());
}

function createFaqItem(entry, index, blockIndex, list) {
  const item = document.createElement('div');
  item.className = ITEM;
  item.dataset.open = 'false';

  const questionId = `faq-${blockIndex}-question-${index}`;
  const answerId = `faq-${blockIndex}-answer-${index}`;

  // Question button
  const questionButton = document.createElement('button');
  questionButton.className = QUESTION;
  questionButton.type = 'button';
  questionButton.id = questionId;
  questionButton.setAttribute('aria-expanded', 'false');
  questionButton.setAttribute('aria-controls', answerId);

  const questionText = document.createElement('span');
  questionText.className = 'text-[15px] font-semibold leading-normal min-[601px]:text-[17px]';
  questionText.textContent = entry.question;

  // Plus / minus icon: the vertical bar turns flat when the item is open.
  const icon = document.createElement('span');
  icon.className = ICON;
  icon.setAttribute('aria-hidden', 'true');

  const horizontalBar = document.createElement('span');
  horizontalBar.className = BAR;
  const verticalBar = document.createElement('span');
  verticalBar.className = `${BAR} [transform:rotate(90deg)] group-aria-[expanded=true]:[transform:rotate(0)]`;
  icon.append(horizontalBar, verticalBar);

  questionButton.append(questionText, icon);

  // Answer panel
  const answer = document.createElement('div');
  answer.className = ANSWER;
  answer.id = answerId;
  answer.setAttribute('role', 'region');
  answer.setAttribute('aria-labelledby', questionId);
  answer.hidden = true;

  const answerContent = document.createElement('div');
  answerContent.className = ANSWER_CONTENT;

  // keep each authored element (p, ul, ol...) as it is, so its markup and links survive
  entry.answerElements.forEach((element) => {
    answerContent.append(element.cloneNode(true));
  });

  answer.append(answerContent);

  // Single-open accordion behavior
  questionButton.addEventListener('click', () => {
    const isCurrentlyOpen = questionButton.getAttribute('aria-expanded') === 'true';

    // Close all FAQ items first.
    list.querySelectorAll('.faq-item').forEach((faqItem) => {
      faqItem.dataset.open = 'false';
      faqItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      faqItem.querySelector('.faq-answer').hidden = true;
    });

    // Open the clicked item if it was previously closed.
    if (!isCurrentlyOpen) {
      item.dataset.open = 'true';
      questionButton.setAttribute('aria-expanded', 'true');
      answer.hidden = false;

      triggerConfetti(item);
    }
  });

  item.append(questionButton, answer);

  return item;
}

export default function decorate(block) {
  const rows = [...block.children];

  // Read authored fields.
  const headingRow = rows[0];
  const descriptionRow = rows[1];
  const questionsRow = rows[2];

  const entries = getFaqEntries(questionsRow);

  // Generate unique IDs when multiple FAQ blocks exist.
  const blockIndex = [...document.querySelectorAll('.faq.block')].indexOf(block);

  block.classList.add(...'box-border w-full py-10 min-[601px]:py-14 min-[901px]:py-[72px]'.split(' '));

  // Inner container.
  const container = document.createElement('div');
  container.className = 'mx-auto box-border w-full max-w-[1100px] px-4 min-[601px]:px-5 min-[901px]:px-6';

  // Header.
  const header = document.createElement('div');
  header.className = 'mx-auto mb-7 max-w-[760px] text-left min-[601px]:mb-9 min-[601px]:text-center min-[901px]:mb-11';

  if (headingRow?.textContent.trim()) {
    const heading = document.createElement('h2');
    heading.className = 'm-0 mb-4 text-[length:clamp(28px,4vw,42px)] font-bold leading-[1.2] tracking-[-0.5px] text-[#164c70]';
    heading.textContent = headingRow.textContent.trim();
    header.append(heading);
  }

  if (descriptionRow?.textContent.trim()) {
    const description = document.createElement('div');
    description.className = 'text-sm leading-[1.8] text-[#5c6d78] min-[601px]:text-base [&_p]:mb-3 [&_p]:mt-0';
    appendAuthoredContent(description, descriptionRow);
    header.append(description);
  }

  // FAQ list.
  const list = document.createElement('div');
  list.className = 'flex flex-col gap-3 min-[601px]:gap-3.5';

  entries.forEach((entry, index) => {
    list.append(createFaqItem(entry, index, blockIndex, list));
  });

  // Build final block.
  container.append(header, list);
  block.replaceChildren(container);
}
