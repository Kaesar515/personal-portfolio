const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const FILTER_PADDING = 64;
const TEXT = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,a,button,label,figcaption,address,summary';
const MARKED_TEXT = `main :is(${TEXT}), .v2-footer :is(p,a), [data-fabric-text]:not(:has(:is(${TEXT})))`;

function textLines(node, range, rtl) {
  range.selectNodeContents(node);
  const rects = range.getClientRects();
  if (rects.length === 1) return [{ rect: rects[0], text: node.textContent }];

  const lines = [];
  let offset = 0;
  for (const letter of node.textContent) {
    range.setStart(node, offset);
    offset += letter.length;
    range.setEnd(node, offset);
    const rect = range.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    let line = lines.at(-1);
    if (!line || Math.abs(line.rect.top - rect.top) > .5) {
      line = { rect, text: '' };
      lines.push(line);
    }
    // At a line break the DOM reports the visible glyphs in logical order.
    if (rtl && rect.right > line.rect.right) line.rect = rect;
    line.text += letter;
  }
  return lines;
}

function appendGlyphs(element, range, metrics, fragment, scrollX, scrollY) {
  const measuredWords = new Set();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent.trim()) continue;
    // Measure the stationary word wrapper while its individual letters are moving.
    const word = node.parentElement.closest('.v2-reveal-word');
    if (word && measuredWords.has(word)) continue;
    if (word) measuredWords.add(word);
    const style = getComputedStyle(node.parentElement);
    if (style.visibility !== 'visible') continue;
    const rtl = style.direction === 'rtl';
    metrics.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const { fontBoundingBoxAscent, fontBoundingBoxDescent } = metrics.measureText('Ag');
    const fontSize = parseFloat(style.fontSize);
    const ascent = fontBoundingBoxAscent ?? fontSize * .8;
    const descent = fontBoundingBoxDescent ?? fontSize * .2;

    const lines = word ? [{ rect: word.getBoundingClientRect(), text: word.textContent }] : textLines(node, range, rtl);
    for (const { rect, text } of lines) {
      if (!rect.width || !rect.height) continue;
      const baseline = rect.top + (rect.height + ascent - descent) / 2;
      const glyphs = document.createElementNS(SVG_NAMESPACE, 'text');
      glyphs.setAttribute('x', String((rtl ? rect.right : rect.left) + scrollX));
      glyphs.setAttribute('y', String(baseline + scrollY));
      glyphs.setAttribute('direction', style.direction);
      glyphs.style.font = metrics.font;
      glyphs.style.letterSpacing = style.letterSpacing;
      glyphs.style.whiteSpace = 'pre';
      glyphs.textContent = style.textTransform === 'uppercase' ? text.toLocaleUpperCase() : text;
      fragment.append(glyphs);
    }
  }
}

export function mountFabricTextMask(layer, mask, filter, shapes) {
  const application = layer.parentElement;
  const metrics = document.createElement('canvas').getContext('2d');
  if (!metrics) return;
  const range = document.createRange();
  const listeners = new AbortController();
  const passive = { passive: true, signal: listeners.signal };
  let frame = 0;
  let hasGlyphs = false;
  let textBounds = [];
  let previousVisibility;
  let previousTransform;

  function setVisible(visible) {
    if (visible !== previousVisibility) {
      mask.dataset.visible = String(visible);
      previousVisibility = visible;
    }
  }

  function alignMask() {
    if (!hasGlyphs) return;
    const { scrollX, scrollY, innerWidth, innerHeight } = window;
    const visible = textBounds.some(({ top, bottom, left, right }) => (
      bottom >= scrollY && top <= scrollY + innerHeight && right >= scrollX && left <= scrollX + innerWidth
    ));
    setVisible(visible);
    if (!visible) return;
    const transform = `translate(${-scrollX} ${-scrollY})`;
    if (transform !== previousTransform) {
      shapes.setAttribute('transform', transform);
      previousTransform = transform;
    }
  }

  function redraw() {
    frame = 0;
    const { scrollX, scrollY, innerHeight } = window;
    const fragment = document.createDocumentFragment();
    textBounds = [];
    for (const element of application.querySelectorAll(MARKED_TEXT)) {
      if (element.parentElement?.closest(MARKED_TEXT)) continue;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom < -innerHeight || rect.top > innerHeight * 2) continue;
      appendGlyphs(element, range, metrics, fragment, scrollX, scrollY);
      textBounds.push({
        top: rect.top + scrollY - FILTER_PADDING, bottom: rect.bottom + scrollY + FILTER_PADDING,
        left: rect.left + scrollX - FILTER_PADDING, right: rect.right + scrollX + FILTER_PADDING,
      });
    }
    const { clientWidth: width, clientHeight: height } = layer;
    mask.setAttribute('width', String(width));
    mask.setAttribute('height', String(height));
    filter.setAttribute('width', String(width + FILTER_PADDING * 2));
    filter.setAttribute('height', String(height + FILTER_PADDING * 2));
    hasGlyphs = Boolean(fragment.childElementCount);
    shapes.replaceChildren(fragment);
    if (!hasGlyphs) setVisible(false);
    alignMask();
  }

  function schedule() {
    if (!listeners.signal.aborted && !document.hidden && !frame) frame = requestAnimationFrame(redraw);
  }

  let lastMaskScroll = 0;
  window.addEventListener('scroll', () => {
    alignMask();
    if (Math.abs(window.scrollY - lastMaskScroll) > window.innerHeight * .65) {
      lastMaskScroll = window.scrollY;
      schedule();
    }
  }, passive);
  window.addEventListener('resize', schedule, passive);
  document.addEventListener('visibilitychange', schedule, passive);
  application.addEventListener('animationend', event => {
    if (event.target instanceof Element && (event.target.matches(MARKED_TEXT) || event.target.querySelector(MARKED_TEXT))) schedule();
  }, passive);
  const changes = new MutationObserver(records => {
    if (records.some(({ target }) => !layer.contains(target))) schedule();
  });
  changes.observe(application, { childList: true, characterData: true, subtree: true });
  const layout = new ResizeObserver(schedule);
  layout.observe(application);
  document.fonts?.ready.then(schedule);
  schedule();

  return () => {
    listeners.abort();
    changes.disconnect();
    layout.disconnect();
    cancelAnimationFrame(frame);
  };
}
