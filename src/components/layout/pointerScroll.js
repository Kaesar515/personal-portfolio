import { useEffect, useRef } from 'react';

const axes = {
  x: { scroll: 'scrollLeft', size: 'clientWidth', extent: 'scrollWidth', start: 'left', end: 'right', coord: 'clientX' },
  y: { scroll: 'scrollTop', size: 'clientHeight', extent: 'scrollHeight', start: 'top', end: 'bottom', coord: 'clientY' },
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function usePointerScroll(track, axis, revealSelector) {
  const { scroll, size, extent, start, end, coord } = axes[axis];
  const mouse = useRef({ frame: 0, speed: 0, drive: 0, position: 0, time: 0, target: null, item: null });

  function stop() {
    const state = mouse.current;
    cancelAnimationFrame(state.frame);
    state.frame = state.time = state.speed = state.drive = 0;
    state.target = state.item = null;
  }

  useEffect(() => stop, []);

  function step(now) {
    const state = mouse.current;
    const row = track.current;
    if (!row) { stop(); return; }
    const max = row[extent] - row[size];
    const elapsed = state.time ? Math.min((now - state.time) / 1000, .032) : 1 / 60;
    state.time = now;

    const destination = state.target === null ? null : clamp(state.target, 0, max);
    const remaining = destination === null ? 0 : destination - state.position;
    const goal = destination === null ? state.drive : clamp(remaining * 9, -780, 780);
    state.speed += (goal - state.speed) * (1 - Math.exp(-elapsed * 18));
    const offset = state.speed * elapsed;
    if (destination !== null && (Math.abs(remaining) < 1 || Math.abs(offset) >= Math.abs(remaining))) {
      state.position = destination;
      state.speed = 0;
      state.target = null;
    } else {
      state.position = clamp(state.position + offset, 0, max);
    }

    row[scroll] = state.position;
    const atEdge = (state.position <= 0 && goal <= 0) || (state.position >= max && goal >= 0);
    if (atEdge || (state.target === null && !state.drive && Math.abs(state.speed) < 5)) {
      state.frame = state.time = state.speed = 0;
      return;
    }
    state.frame = requestAnimationFrame(step);
  }

  function move(event) {
    if (event.pointerType !== 'mouse') return;
    const row = track.current;
    if (!row || row[extent] - row[size] < 2) return;
    const state = mouse.current;
    const rect = row.getBoundingClientRect();
    const edge = axis === 'x' ? 42 : 27;
    const pointer = event[coord];
    const direction = pointer < rect[start] + edge ? -1 : pointer > rect[end] - edge ? 1 : 0;
    if (direction) {
      const depth = direction < 0 ? rect[start] + edge - pointer : pointer - rect[end] + edge;
      const speed = axis === 'x' ? 820 : 280;
      state.drive = direction * speed * (.35 + .65 * clamp(depth / edge, 0, 1));
      state.target = state.item = null;
    } else {
      state.drive = 0;
      const item = revealSelector && event.target.closest(revealSelector);
      if (item !== state.item) {
        state.item = item;
        state.target = null;
        if (item && row.contains(item)) {
          const left = item.offsetLeft;
          const right = left + item.offsetWidth;
          if (left < row.scrollLeft + 2) state.target = left - 12;
          else if (right > row.scrollLeft + row.clientWidth - 2) state.target = right + 12 - row.clientWidth;
        }
      }
    }

    if (!state.frame && (state.drive || state.target !== null)) {
      state.position = row[scroll];
      state.frame = requestAnimationFrame(step);
    }
  }

  function leave() {
    const state = mouse.current;
    state.drive = 0;
    state.target = state.item = null;
  }

  return { move, leave, stop };
}
