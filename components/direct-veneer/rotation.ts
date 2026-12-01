// The rear of this sectional model exposes the cut ends of the dental arch.
export const MAX_ROTATION = 80;

/** Report signed model yaw. A drag to the right turns the specimen to the right. */
export function attachRotation(element: HTMLElement, onChange: (degrees: number) => void): () => void {
  let degrees = 0;
  let endGesture: (() => void) | undefined;

  function rotate(value: number) {
    const next = Math.max(-MAX_ROTATION, Math.min(MAX_ROTATION, value));
    if (degrees === next) return;
    degrees = next;
    onChange(degrees);
  }

  function pointerDown(start: PointerEvent) {
    if (!start.isPrimary || start.button !== 0 || endGesture) return;
    const { pointerId, clientX, clientY } = start;
    const threshold = start.pointerType === 'mouse' ? 3 : 7;
    const sensitivity = 145 / Math.max(1, element.getBoundingClientRect().width);
    const events = new AbortController();
    const { signal } = events;
    const doc = element.ownerDocument;
    let horizontal = false;
    let previousX = clientX;

    function finish() {
      events.abort();
      endGesture = undefined;
      delete element.dataset.rotating;
      if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
    }

    function move(event: PointerEvent) {
      if (event.pointerId !== pointerId) return;
      if (start.pointerType === 'mouse' && !(event.buttons & 1)) { finish(); return; }
      if (!horizontal) {
        const dx = Math.abs(event.clientX - clientX), dy = Math.abs(event.clientY - clientY);
        if (Math.max(dx, dy) < threshold) return;
        if (dy >= dx) { finish(); return; }
        if (dx < dy * 1.25) return;
        horizontal = true;
        element.setPointerCapture(pointerId);
        element.dataset.rotating = 'true';
        element.focus({ preventScroll: true });
      }
      rotate(degrees + (event.clientX - previousX) * sensitivity);
      previousX = event.clientX;
    }

    function endPointer(event: PointerEvent) {
      if (event.pointerId === pointerId) finish();
    }

    endGesture = finish;
    // Detect a second finger even when it lands outside the canvas. The browser
    // keeps its native pan and pinch gestures throughout this passive observation.
    doc.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch' && event.pointerId !== pointerId) finish();
    }, { capture: true, passive: true, signal });
    doc.addEventListener('pointermove', move, { passive: true, signal });
    doc.addEventListener('pointerup', endPointer, { passive: true, signal });
    doc.addEventListener('pointercancel', endPointer, { passive: true, signal });
    element.addEventListener('lostpointercapture', endPointer, { signal });
    doc.defaultView?.addEventListener('blur', finish, { signal });
  }

  function keyDown(event: KeyboardEvent) {
    if (event.target !== element || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') rotate(degrees - 8);
    else if (event.key === 'ArrowRight') rotate(degrees + 8);
    else if (event.key === 'Home') rotate(0);
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  element.addEventListener('pointerdown', pointerDown, { passive: true });
  element.addEventListener('keydown', keyDown);
  return () => {
    endGesture?.();
    element.removeEventListener('pointerdown', pointerDown);
    element.removeEventListener('keydown', keyDown);
  };
}
