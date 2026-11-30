import type { CSSProperties, PointerEvent } from 'react';
import { useCallback, useRef, useState } from 'react';

// Strongest magnification a selection can reach, so a tiny box never blows a
// few pixels up to the whole screen
const MAX_ZOOM = 8;
// A drag shorter than this on either side is a stray click, not a selection
const MIN_SELECTION_PX = 12;
// Room kept around the selected region once it fills the view
const FIT_PADDING_PX = 16;

type Point = { x: number; y: number };

type ZoomTransform = { scale: number; x: number; y: number };

// In surface pixels, for drawing the rectangle while dragging
export type SelectionBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const IDENTITY: ZoomTransform = { scale: 1, x: 0, y: 0 };

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function toBox(a: Point, b: Point): SelectionBox {
  return {
    left: Math.min(a.x, b.x),
    top: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };
}

// The transform that centres the selected box and scales it to fill the
// surface. The box is read against the photo as drawn now, so a selection
// made while zoomed zooms further into what is on screen.
function fitSelection(
  surface: HTMLElement,
  image: HTMLImageElement,
  box: SelectionBox
): ZoomTransform {
  const surfaceRect = surface.getBoundingClientRect();
  const drawn = image.getBoundingClientRect();

  // Selection as fractions of the photo
  const fx = (surfaceRect.left + box.left - drawn.left) / drawn.width;
  const fy = (surfaceRect.top + box.top - drawn.top) / drawn.height;
  const fw = box.width / drawn.width;
  const fh = box.height / drawn.height;

  // Untransformed layout box of the photo inside the surface
  const width = image.offsetWidth;
  const height = image.offsetHeight;
  const room = {
    width: surface.clientWidth - FIT_PADDING_PX * 2,
    height: surface.clientHeight - FIT_PADDING_PX * 2,
  };

  const scale = Math.min(
    room.width / (fw * width),
    room.height / (fh * height),
    MAX_ZOOM
  );
  if (scale <= 1) return IDENTITY;

  const centreX = (fx + fw / 2) * width;
  const centreY = (fy + fh / 2) * height;

  return {
    scale,
    x: surface.clientWidth / 2 - image.offsetLeft - scale * centreX,
    y: surface.clientHeight / 2 - image.offsetTop - scale * centreY,
  };
}

// Region zoom for the full screen photo: drag a rectangle over the photo and
// that region fills the view. Shared by the inspect modals, reset on every
// navigation and by Esc (see useJudgingKeyboard).
export function useImageZoom() {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragStartRef = useRef<Point | null>(null);
  const [transform, setTransform] = useState<ZoomTransform>(IDENTITY);
  const [selection, setSelection] = useState<SelectionBox | null>(null);

  const resetZoom = useCallback(() => {
    dragStartRef.current = null;
    setSelection(null);
    setTransform(IDENTITY);
  }, []);

  // Pointer position in surface pixels, held to the visible part of the photo
  const pointOnPhoto = useCallback((event: PointerEvent<HTMLElement>) => {
    const surface = surfaceRef.current;
    const image = imageRef.current;
    if (!surface || !image) return null;

    const surfaceRect = surface.getBoundingClientRect();
    const drawn = image.getBoundingClientRect();
    const left = Math.max(drawn.left, surfaceRect.left);
    const right = Math.min(drawn.right, surfaceRect.right);
    const top = Math.max(drawn.top, surfaceRect.top);
    const bottom = Math.min(drawn.bottom, surfaceRect.bottom);

    return {
      x: clamp(event.clientX, left, right) - surfaceRect.left,
      y: clamp(event.clientY, top, bottom) - surfaceRect.top,
    };
  }, []);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      const point = pointOnPhoto(event);
      if (!point) return;

      event.currentTarget.setPointerCapture(event.pointerId);
      dragStartRef.current = point;
      setSelection(toBox(point, point));
    },
    [pointOnPhoto]
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const start = dragStartRef.current;
      const point = start && pointOnPhoto(event);
      if (start && point) setSelection(toBox(start, point));
    },
    [pointOnPhoto]
  );

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const start = dragStartRef.current;
      const point = start && pointOnPhoto(event);
      dragStartRef.current = null;
      setSelection(null);

      const surface = surfaceRef.current;
      const image = imageRef.current;
      if (!start || !point || !surface || !image) return;

      const box = toBox(start, point);
      if (box.width < MIN_SELECTION_PX || box.height < MIN_SELECTION_PX) {
        return;
      }
      setTransform(fitSelection(surface, image, box));
    },
    [pointOnPhoto]
  );

  const handlePointerCancel = useCallback(() => {
    dragStartRef.current = null;
    setSelection(null);
  }, []);

  const imageStyle: CSSProperties = {
    transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
    transformOrigin: '0 0',
  };

  return {
    zoomLevel: transform.scale,
    isZoomActive: transform.scale > 1 || selection !== null,
    selection,
    imageStyle,
    surfaceRef,
    imageRef,
    pointerHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
    },
    resetZoom,
  };
}

export type ImageZoom = ReturnType<typeof useImageZoom>;
