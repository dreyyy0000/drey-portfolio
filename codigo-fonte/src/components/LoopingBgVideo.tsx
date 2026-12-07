import { useEffect, useRef } from 'react';

interface LoopingBgVideoProps {
  src: string;
  fadeTop?: boolean;
  fadeBottom?: boolean;
  scrimClassName?: string;
  objectPositionClass?: string;
}

export function LoopingBgVideo({
  src,
  fadeTop = false,
  fadeBottom = false,
  scrimClassName,
  objectPositionClass = 'object-center',
}: LoopingBgVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;

    const tryPlay = () => {
      if (document.visibilityState === 'hidden') return;
      if (video.paused) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        tryPlay();
      } else if (!video.paused) {
        video.pause();
      }
    };

    const onEnded = () => {
      video.currentTime = 0;
      tryPlay();
    };

    video.addEventListener('loadedmetadata', tryPlay);
    video.addEventListener('loadeddata', tryPlay);
    video.addEventListener('canplay', tryPlay);
    video.addEventListener('ended', onEnded);
    document.addEventListener('visibilitychange', onVisibilityChange);

    tryPlay();

    return () => {
      video.removeEventListener('loadedmetadata', tryPlay);
      video.removeEventListener('loadeddata', tryPlay);
      video.removeEventListener('canplay', tryPlay);
      video.removeEventListener('ended', onEnded);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [src]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <video
        ref={videoRef}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        className={`h-full w-full object-cover ${objectPositionClass}`}
        style={{
          transform: 'translate3d(0, 0, 0)',
          backfaceVisibility: 'hidden',
          willChange: 'transform',
        }}
      />

      {scrimClassName && <div className={`pointer-events-none absolute inset-0 ${scrimClassName}`} />}

      {fadeTop && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0C0C0C] to-transparent" />
      )}

      {fadeBottom && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0C0C0C] to-transparent" />
      )}
    </div>
  );
}
