import { CAMERA, clamp, createFabric, nodeCountForWidth, terrainForSeed } from './fabricGeometry.js';

const BANDS = [.075, .115, .17, .24, .33, .43];
const DEGREE = Math.PI / 180;
const DEFAULT_YAW = -.25;
const POINTER_RADIUS = 48;
const CONTACT_AIM_DENT = .36;
const CONTACT_WEIGHT = 1.24;
const INTERACTIVE = 'button, a, input, select, dialog, header, label, textarea, summary';
const phoneRestingY = height => Math.min(height * .40, 248);

// The projection, lighting, signals, and pointer model below come from the
// accepted Combined comparison renderer. The React adapter owns its lifecycle.
export function mountFabric(canvas, seed) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const previewThickerLines = import.meta.env?.MODE === 'review'
    && new URLSearchParams(window.location.search).get('fabric') === 'thicker';
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const styles = getComputedStyle(document.documentElement);
  const rgb = styles.getPropertyValue('--fabric-color').trim();
  const spark = styles.getPropertyValue('--fabric-spark').trim();
  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  const camera = CAMERA;
  const terrain = terrainForSeed(seed);
  const waves = [];
  const signals = [];
  const pointer = { x: 0, y: 0, fabricX: 0, fabricZ: 0, targetX: 0, targetZ: 0, yaw: -.21, pitch: 0, depression: 0, strength: 0, active: false, node: null };
  let points = [];
  let edges = [];
  let grid = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime;
  let elapsed = 0;
  let playTime = 0;
  let nextSignal = .38;
  let lastHoverSignal = -1;
  let viewBounds = null;
  let scrollDrift = 0;
  let scrollOffset = 0;
  let scrollVelocity = 0;
  let pageTravel = 1;
  let paintReady = false;
  let touchPosition;
  let touchTarget;
  let pendingPointer;
  let pointerFieldDirty = true;
  let paintedBounds;
  let pixelRatio = 1;
  let meshLineScale = 1;
  let resizePending = false;

  canvas.dataset.terrain = String(seed);

  function color(alpha, tone = rgb) {
    return `rgb(${tone} / ${clamp(alpha, 0, 1)})`;
  }

  const lineColors = BANDS.map(opacity => color(opacity));
  const dotColors = BANDS.map((_, band) => [color(.25 + band * .126), color(.25 + band * .126, spark)]);
  const clearHalo = color(0);
  const clearSparkHalo = color(0, spark);

  function projectFabric(time, pointerFrames) {
    const mobile = width < 700;
    const phone = width <= 650;
    const sensitivity = preference.matches ? .66 : 1;
    const targetYaw = DEFAULT_YAW + (pointer.active ? pointer.x * .35 * sensitivity : 0);
    const targetPitch = pointer.active ? pointer.y * .18 * sensitivity : 0;
    const tiltEase = 1 - .84 ** pointerFrames;
    pointer.yaw += (targetYaw - pointer.yaw) * tiltEase;
    pointer.pitch += (targetPitch - pointer.pitch) * tiltEase;
    const dx = pointer.targetX - pointer.fabricX;
    const dz = pointer.targetZ - pointer.fabricZ;
    if (dx || dz) {
      let centerEase = 1;
      if (pointer.depression >= .01 && Math.abs(dx) + Math.abs(dz) >= .015) {
        // Nearby points follow quickly. A switch to a distant fold has a bounded step.
        centerEase = Math.min(1 - .61 ** pointerFrames, .54 * pointerFrames / Math.hypot(dx, dz));
      }
      pointer.fabricX += dx * centerEase;
      pointer.fabricZ += dz * centerEase;
      pointerFieldDirty = true;
    }
    const depressionEase = 1 - .79 ** pointerFrames;
    pointer.depression += ((pointer.active ? pointer.strength : 0) - pointer.depression) * depressionEase;
    const yaw = pointer.yaw + camera.yaw * DEGREE;
    const pitch = camera.pitch * DEGREE + pointer.pitch;
    const cosine = Math.cos(yaw);
    const sine = Math.sin(yaw);
    const pitchCosine = Math.cos(pitch);
    const pitchSine = Math.sin(pitch);
    const dentScreenY = 1.04 * pitchCosine - .29 * pitchSine;
    const dentScreenDepth = 1.04 * pitchSine + .29 * pitchCosine;
    const centerX = width * .50;
    const restingY = phone ? phoneRestingY(height) : height * (mobile ? .49 : .57);
    const centerY = restingY - scrollOffset;
    const regionWidth = Math.min(1660, width * .88);
    const regionHeight = Math.min(390, height * (mobile ? .42 : .46));
    const calibrating = !viewBounds;
    const referenceCosine = Math.cos(DEFAULT_YAW);
    const referenceSine = Math.sin(DEFAULT_YAW);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const point of points) {
      const { x, z, valley, fade } = point;
      const fold = Math.sin(point.foldBase - time * .58) * terrain.fold;
      const ridge = Math.sin(point.ridgeBase + time * .42) * terrain.ridge;
      if (pointerFieldDirty) {
        const distance = Math.hypot(x - pointer.fabricX, z - pointer.fabricZ);
        point.pointerDent = Math.exp(-distance * distance / .60);
        point.pointerLight = Math.max(0, 1 - distance * 1.10);
      }
      const dent = point.pointerDent * pointer.depression * .85;
      let y = fold + ridge - valley - dent;
      let ripple = 0;
      for (const wave of waves) {
        const crest = wave.distances[point.id] - wave.age * 2.45;
        const envelope = Math.exp(-crest * crest / .27) * Math.max(0, 1 - wave.age / 2.3);
        y += Math.cos(crest * 11) * envelope * .29;
        ripple = Math.max(ripple, envelope);
      }

      const horizontal = x * cosine + z * sine;
      const depth = z * cosine - x * sine;
      const eyeY = depth * .435 - y * 1.04;
      const eyeDepth = depth * .66 - y * .29;
      const rotatedY = eyeY * pitchCosine - eyeDepth * pitchSine;
      const rotatedDepth = eyeY * pitchSine + eyeDepth * pitchCosine;
      const perspective = 1 / (8.2 + rotatedDepth);
      point.px = horizontal * perspective;
      point.py = rotatedY * perspective;
      // Use a fixed hover offset to aim toward the visible dent without letting
      // the live deformation shift its own target.
      const aimOffset = CONTACT_AIM_DENT - dent;
      const hoverPerspective = 1 / (8.2 + rotatedDepth + aimOffset * dentScreenDepth);
      point.hoverX = horizontal * hoverPerspective;
      point.hoverY = (rotatedY + aimOffset * dentScreenY) * hoverPerspective;
      point.hoverScale = hoverPerspective * 8.2;
      point.size = perspective * 8.2;
      const tint = .27 + .30 * Math.max(0, fold + ridge + .24) + .035 * (3.5 - depth);
      point.highlight = point.pointerLight * pointer.depression;
      point.light = Math.min(1, tint * fade + ripple * .52 + point.highlight * .35);
      if (calibrating) {
        const surfaceY = fold + ridge - valley;
        const neutralDepth = z * referenceCosine - x * referenceSine;
        const neutralPerspective = 1 / (8.2 + neutralDepth * .66 - surfaceY * .29);
        const referenceX = (x * referenceCosine + z * referenceSine) * neutralPerspective;
        const referenceY = (neutralDepth * .435 - surfaceY * 1.04) * neutralPerspective;
        minX = Math.min(minX, referenceX);
        maxX = Math.max(maxX, referenceX);
        minY = Math.min(minY, referenceY);
        maxY = Math.max(maxY, referenceY);
      }
    }
    pointerFieldDirty = false;

    if (calibrating) viewBounds = { minX, maxX, minY, maxY };
    const bounds = viewBounds;
    const fitX = regionWidth / (bounds.maxX - bounds.minX);
    const scale = Math.min(fitX, regionHeight / (bounds.maxY - bounds.minY));
    const zoom = camera.zoom / 100;
    const horizontalScale = fitX * zoom;
    const verticalScale = scale * zoom * (phone ? 1.24 : 1);
    const midX = (bounds.minX + bounds.maxX) / 2;
    const midY = (bounds.minY + bounds.maxY) / 2;
    const rollCosine = Math.cos(camera.roll * DEGREE);
    const rollSine = Math.sin(camera.roll * DEGREE);
    const mirrorX = camera.flipX ? -1 : 1;
    const mirrorY = camera.flipY ? -1 : 1;
    for (const point of points) {
      const x = (point.px - midX) * horizontalScale;
      const y = (point.py - midY) * verticalScale;
      point.sx = centerX + (x * rollCosine - y * rollSine) * mirrorX;
      point.sy = centerY + (x * rollSine + y * rollCosine) * mirrorY;
      const hoverX = (point.hoverX - midX) * horizontalScale;
      const hoverY = (point.hoverY - midY) * verticalScale;
      point.hx = centerX + (hoverX * rollCosine - hoverY * rollSine) * mirrorX;
      point.hy = centerY + (hoverX * rollSine + hoverY * rollCosine) * mirrorY;
    }
  }

  function addSignal(start) {
    const path = [start];
    for (let step = 0; step < 4; step++) {
      const choices = points[path.at(-1)].neighbors.filter(id => !path.includes(id));
      if (!choices.length) break;
      path.push(choices[Math.floor(Math.random() * choices.length)]);
    }
    if (path.length < 2) return;
    if (signals.length === 5) signals.shift();
    signals.push({ path, age: 0 });
  }

  function signalPoint(path, progress) {
    const step = Math.min(path.length - 2, Math.floor(progress));
    const fraction = progress - step;
    const first = points[path[step]];
    const second = points[path[step + 1]];
    return {
      x: first.sx + (second.sx - first.sx) * fraction,
      y: first.sy + (second.sy - first.sy) * fraction,
    };
  }

  function paintSignals() {
    for (const { path, age } of signals) {
      const progress = age * 4.3;
      const end = Math.min(path.length - 1, progress);
      const start = Math.max(0, progress - .86);
      if (start >= end) continue;
      const tail = signalPoint(path, start);
      const tip = signalPoint(path, end);
      const trace = context.createLinearGradient(tail.x, tail.y, tip.x, tip.y);
      trace.addColorStop(0, color(0, spark));
      trace.addColorStop(.65, color(.68, spark));
      trace.addColorStop(1, color(.95));
      context.beginPath();
      context.moveTo(tail.x, tail.y);
      for (let step = Math.floor(start) + 1; step < end; step++) {
        const point = points[path[step]];
        context.lineTo(point.sx, point.sy);
      }
      context.lineTo(tip.x, tip.y);
      context.strokeStyle = trace;
      context.lineWidth = 1.65;
      context.stroke();
      context.beginPath();
      context.arc(tip.x, tip.y, 2, 0, Math.PI * 2);
      context.fillStyle = color(.89, spark);
      context.fill();
    }
  }

  function paint(pointerFrames) {
    if (paintedBounds) {
      const { left, top, right, bottom } = paintedBounds;
      context.clearRect(left, top, right - left, bottom - top);
    }
    projectFabric(elapsed, pointerFrames);

    const paths = BANDS.map(() => new Path2D());
    for (const [start, end] of edges) {
      const first = points[start];
      const second = points[end];
      const band = Math.min(paths.length - 1, Math.floor((first.light + second.light) * 4.9));
      paths[band].moveTo(first.sx, first.sy);
      paths[band].lineTo(second.sx, second.sy);
    }
    for (let band = 0; band < paths.length; band++) {
      context.lineWidth = (band >= 4 ? 1.08 : .63) * meshLineScale;
      context.strokeStyle = lineColors[band];
      context.stroke(paths[band]);
    }

    const dots = BANDS.map(() => [new Path2D(), new Path2D()]);
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    let padding = 2;
    for (const point of points) {
      left = Math.min(left, point.sx);
      top = Math.min(top, point.sy);
      right = Math.max(right, point.sx);
      bottom = Math.max(bottom, point.sy);
      const tone = point.blue ? spark : rgb;
      if ((point.blue && point.id % 4 === 0 && point.light > .47) || point.highlight > .75) {
        const radius = Math.max(5, point.size * (8 + point.highlight * 7));
        padding = Math.max(padding, radius);
        const halo = context.createRadialGradient(point.sx, point.sy, 0, point.sx, point.sy, radius);
        halo.addColorStop(0, color(point.light * .55, tone));
        halo.addColorStop(1, point.blue ? clearSparkHalo : clearHalo);
        context.fillStyle = halo;
        context.fillRect(point.sx - radius, point.sy - radius, radius * 2, radius * 2);
      }
      const dotRadius = Math.max(.8, point.size * (point.blue ? 1.65 : 1.25)) + point.highlight * 1.5;
      padding = Math.max(padding, dotRadius);
      const band = Math.min(dots.length - 1, Math.floor(point.light * dots.length));
      const path = dots[band][Number(point.blue)];
      path.moveTo(point.sx + dotRadius, point.sy);
      path.arc(point.sx, point.sy, dotRadius, 0, Math.PI * 2);
    }
    for (let band = 0; band < dots.length; band++) {
      context.fillStyle = dotColors[band][0];
      context.fill(dots[band][0]);
      context.fillStyle = dotColors[band][1];
      context.fill(dots[band][1]);
    }
    paintSignals();
    paintedBounds = {
      left: Math.floor(left - padding - 1), top: Math.floor(top - padding - 1),
      right: Math.ceil(right + padding + 1), bottom: Math.ceil(bottom + padding + 1),
    };
  }

  function tick(time) {
    frame = 0;
    // Resizing clears the bitmap. Do it in the same frame as the next paint.
    if (resizePending || (window.devicePixelRatio || 1) !== pixelRatio) {
      resizePending = false;
      resize();
    }
    const frameSeconds = lastTime === undefined ? 0 : (time - lastTime) / 1000;
    const pointerFrames = lastTime === undefined ? 1 : Math.min(.05, frameSeconds) * 60;
    const delta = Math.min(.034, frameSeconds);
    lastTime = time;
    // Keep the phone's home placement in the projection so hit testing
    // follows the fabric, and use the same easing when leaving Home.
    const homeOffset = width <= 650 && canvas.hasAttribute('data-home')
      ? height * .48 - phoneRestingY(height)
      : 0;
    const scrollTarget = scrollDrift - homeOffset;
    if (!paintReady) scrollOffset = scrollTarget;
    const scrollError = scrollOffset - scrollTarget;
    if (Math.abs(scrollError) < .05 && Math.abs(scrollVelocity) < .2) {
      scrollOffset = scrollTarget;
      scrollVelocity = 0;
    } else {
      // Critical damping keeps velocity continuous when a wheel step changes direction.
      const response = preference.matches ? 15 : 12;
      const slope = scrollVelocity + response * scrollError;
      const timeStep = Math.min(.05, frameSeconds);
      const decay = Math.exp(-response * timeStep);
      scrollOffset = scrollTarget + (scrollError + slope * timeStep) * decay;
      scrollVelocity = (scrollVelocity - response * slope * timeStep) * decay;
    }

    playTime += delta;
    elapsed += delta * (preference.matches ? .42 : 1);
    if (playTime >= nextSignal) {
      const row = grid[2 + Math.floor(Math.random() * (grid.length - 4))];
      const column = 4 + Math.floor(Math.random() * (row.length - 8));
      addSignal(row.first + column);
      nextSignal = playTime + (preference.matches ? 2.35 : 1.35) + Math.random() * .55;
    }
    for (let index = waves.length - 1; index >= 0; index--) {
      waves[index].age += delta;
      if (waves[index].age > 2.3) waves.splice(index, 1);
    }
    for (let index = signals.length - 1; index >= 0; index--) {
      const signal = signals[index];
      signal.age += delta;
      if (signal.age * 4.3 >= signal.path.length - 1 + .86) signals.splice(index, 1);
    }
    if (touchTarget) {
      // Fill the gaps between touch samples before choosing a point on the mesh.
      touchPosition ??= touchTarget;
      const dx = touchTarget.x - touchPosition.x;
      const dy = touchTarget.y - touchPosition.y;
      const ease = Math.abs(dx) + Math.abs(dy) < .5 ? 1 : 1 - .52 ** pointerFrames;
      touchPosition = { x: touchPosition.x + dx * ease, y: touchPosition.y + dy * ease };
      followPointer(touchPosition);
      if (ease === 1) touchTarget = undefined;
    } else if (pendingPointer) {
      followPointer(pendingPointer);
      pendingPointer = undefined;
    }
    paint(pointerFrames);
    paintReady = true;
    schedule();
  }

  function schedule() {
    if (!document.hidden && !frame) frame = requestAnimationFrame(tick);
  }

  function updateScrollTarget() {
    const scroll = Math.max(0, window.scrollY);
    const progress = Math.min(1, scroll / pageTravel);
    const travel = width <= 650 ? Math.min(height * .26, 185) : Math.min(height * .29, 250);
    const lead = -Math.expm1(-scroll / 420);
    scrollDrift = travel * (.38 * lead + .62 * progress);
  }

  function updateScrollRange() {
    pageTravel = Math.max(1, document.documentElement.scrollHeight - height);
    updateScrollTarget();
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    meshLineScale = previewThickerLines && width <= 600 && height >= width ? 1.16 : 1;
    const density = nodeCountForWidth(width);
    if (density !== points.length) {
      ({ points, edges, grid } = createFabric(density, terrain));
      viewBounds = null;
      pointerFieldDirty = true;
      pointer.node = null;
      waves.length = 0;
      signals.length = 0;
      canvas.dataset.nodes = String(density);
    }
    // Smaller surfaces have headroom for a denser bitmap without increasing the desktop fill cost.
    const ratioLimit = width * height <= 450_000 ? 1.65 : 1.5;
    pixelRatio = window.devicePixelRatio || 1;
    const ratio = Math.min(pixelRatio, ratioLimit);
    const bitmapWidth = Math.round(width * ratio);
    const bitmapHeight = Math.round(height * ratio);
    if (canvas.width !== bitmapWidth) canvas.width = bitmapWidth;
    if (canvas.height !== bitmapHeight) canvas.height = bitmapHeight;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    updateScrollRange();
  }

  function closestPoint(screenX, screenY, anchor, hover = false) {
    let nearest;
    let bestScore = Infinity;
    for (const point of points) {
      const screenDistance = ((hover ? point.hx : point.sx) - screenX) ** 2 + ((hover ? point.hy : point.sy) - screenY) ** 2;
      if (screenDistance >= POINTER_RADIUS ** 2) continue;
      // Folds can overlap on screen. Prefer following the same part of the mesh
      // until another part is clearly closer to the mouse.
      const meshDistance = anchor ? (point.x - anchor.x) ** 2 + (point.z - anchor.z) ** 2 : 0;
      const depthPenalty = hover ? 36 * clamp((1.2 - point.hoverScale) / .5, 0, 1) : 0;
      const score = screenDistance + Math.min(144, 24 * meshDistance) + depthPenalty;
      if (score >= bestScore) continue;
      nearest = point;
      bestScore = score;
    }
    return nearest;
  }

  function refineContact(point, x, y) {
    let distance = (x - point.hx) ** 2 + (y - point.hy) ** 2;
    let targetX = point.x;
    let targetZ = point.z;
    // Refine the chosen fold locally. A nearby projected edge on another fold
    // must not pull the dent away from the mouse's current patch.
    for (const id of point.neighbors) {
      const neighbor = points[id];
      const dx = neighbor.hx - point.hx;
      const dy = neighbor.hy - point.hy;
      const length = dx * dx + dy * dy;
      if (length < 1) continue;
      const along = clamp(((x - point.hx) * dx + (y - point.hy) * dy) / length, 0, 1);
      const candidate = (x - point.hx - dx * along) ** 2 + (y - point.hy - dy * along) ** 2;
      if (candidate >= distance) continue;
      const mix = along * neighbor.hoverScale / ((1 - along) * point.hoverScale + along * neighbor.hoverScale);
      targetX = point.x + (neighbor.x - point.x) * mix;
      targetZ = point.z + (neighbor.z - point.z) * mix;
      distance = candidate;
    }
    return { x: targetX, z: targetZ, distance: Math.sqrt(distance) };
  }

  function followPointer({ x, y, overControl = false }) {
    if (!paintReady) return;
    const anchor = pointer.active && pointer.node !== null ? points[pointer.node] : undefined;
    const near = overControl ? undefined : closestPoint(x, y, anchor, true);
    pointer.active = true;
    const previous = pointer.node;
    pointer.node = near?.id ?? null;
    pointer.x = x / width - .5;
    pointer.y = y / height - .5;
    pointer.strength = 0;
    if (near) {
      const contact = refineContact(near, x, y);
      const proximity = clamp((POINTER_RADIUS - contact.distance) / (POINTER_RADIUS - 16), 0, 1);
      pointer.strength = proximity * proximity * (3 - 2 * proximity) * CONTACT_WEIGHT;
      pointer.targetX = contact.x;
      pointer.targetZ = contact.z;
      if (previous !== near.id && playTime - lastHoverSignal > .18) {
        addSignal(near.id);
        lastHoverSignal = playTime;
      }
    }
  }

  function stopFollowing() {
    pendingPointer = undefined;
    pointer.active = false;
  }

  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    pendingPointer = {
      x: event.clientX,
      y: event.clientY,
      overControl: Boolean(event.target.closest?.(INTERACTIVE)),
    };
  }, options);
  window.addEventListener('pointerout', event => {
    if (event.pointerType !== 'touch' && !event.relatedTarget) stopFollowing();
  }, options);
  window.addEventListener('pointerup', event => {
    if (!paintReady || event.button !== 0 || event.target.closest?.(INTERACTIVE)) return;
    const near = closestPoint(event.clientX, event.clientY);
    if (!near) return;
    if (waves.length === 3) waves.shift();
    // The projected positions move, but source distances on the fabric stay fixed.
    const distances = Float64Array.from(points, ({ x, z }) => Math.hypot(x - near.x, z - near.z));
    waves.push({ distances, age: 0 });
    addSignal(near.id);
  }, options);
  function endTouch() {
    if (touchPosition || touchTarget) stopFollowing();
    touchPosition = undefined;
    touchTarget = undefined;
  }

  // Pointer events are canceled when native scrolling begins. Passive touch
  // events can continue tracking the finger without taking over the gesture.
  window.addEventListener('touchstart', event => {
    endTouch();
    if (event.touches.length !== 1 || event.target.closest?.(INTERACTIVE)) return;
    const { clientX, clientY } = event.touches[0];
    pendingPointer = undefined;
    touchPosition = { x: clientX, y: clientY };
    touchTarget = touchPosition;
  }, options);
  window.addEventListener('touchmove', event => {
    if (!touchPosition || event.touches.length !== 1) return;
    const { clientX, clientY } = event.touches[0];
    touchTarget = { x: clientX, y: clientY };
  }, options);
  window.addEventListener('touchend', endTouch, options);
  window.addEventListener('touchcancel', endTouch, options);
  window.addEventListener('scroll', updateScrollTarget, options);
  function queueResize() {
    resizePending = true;
    schedule();
  }
  window.addEventListener('resize', queueResize, options);
  document.addEventListener('visibilitychange', () => {
    lastTime = undefined;
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      updateScrollTarget();
      schedule();
    }
  }, options);
  const layout = new ResizeObserver(updateScrollRange);
  layout.observe(document.body);
  const surface = new ResizeObserver(queueResize);
  surface.observe(canvas);
  resize();
  schedule();

  return () => {
    listeners.abort();
    layout.disconnect();
    surface.disconnect();
    cancelAnimationFrame(frame);
  };
}
