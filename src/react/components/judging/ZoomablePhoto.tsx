import type { ImageZoom } from '../../hooks/useImageZoom';

type ZoomablePhotoProps = {
  zoom: ImageZoom;
  src: string;
  alt: string;
};

// Full screen photo of the inspect views: drag a rectangle to zoom into it
export function ZoomablePhoto({ zoom, src, alt }: ZoomablePhotoProps) {
  const { surfaceRef, imageRef, pointerHandlers, imageStyle, selection } = zoom;

  return (
    <div
      ref={surfaceRef}
      className="absolute inset-0 flex touch-none select-none items-center justify-center overflow-hidden p-2 cursor-crosshair"
      {...pointerHandlers}
    >
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        style={imageStyle}
        className="max-h-full max-w-full border border-border-strong object-contain transition-transform duration-200 ease-out motion-reduce:transition-none"
        draggable={false}
      />
      {selection && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute border border-accent bg-accent/10"
          style={{
            left: selection.left,
            top: selection.top,
            width: selection.width,
            height: selection.height,
          }}
        />
      )}
    </div>
  );
}
