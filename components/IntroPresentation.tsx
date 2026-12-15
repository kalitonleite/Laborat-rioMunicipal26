import React, { useEffect, useRef, useState } from 'react';

interface IntroPresentationProps {
  isVisible: boolean;
  startUnmuted?: boolean;
  onFinish: () => void;
}

const IntroPresentation: React.FC<IntroPresentationProps> = ({
  isVisible,
  startUnmuted = false,
  onFinish,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(!startUnmuted);
  const [isClosing, setIsClosing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const finishTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (finishTimerRef.current) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    setIsClosing(false);
    setProgress(0);
    setAutoplayBlocked(false);

    const video = videoRef.current;
    if (!video) return;

    const wantUnmuted = startUnmuted;
    video.currentTime = 0;
    video.muted = !wantUnmuted;
    setIsMuted(!wantUnmuted);

    const startPlayback = async () => {
      try {
        await video.play();
      } catch {
        // Fallback: navegadores bloqueiam autoplay com som antes de interação; tenta no mudo
        try {
          video.muted = true;
          setIsMuted(true);
          await video.play();
        } catch {
          setAutoplayBlocked(true);
        }
      }
    };

    startPlayback();
  }, [isVisible, startUnmuted]);

  const triggerFinish = () => {
    if (isClosing) return;
    setIsClosing(true);
    if (videoRef.current) {
      videoRef.current.pause();
    }
    finishTimerRef.current = window.setTimeout(() => {
      onFinish();
    }, 450);
  };

  const handleToggleMute = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);

    if (video.paused) {
      try {
        await video.play();
        setAutoplayBlocked(false);
      } catch {
        // Ignore play errors here
      }
    }
  };

  const handleManualStart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    try {
      video.muted = false;
      setIsMuted(false);
      await video.play();
      setAutoplayBlocked(false);
    } catch {
      try {
        video.muted = true;
        setIsMuted(true);
        await video.play();
        setAutoplayBlocked(false);
      } catch {
        triggerFinish();
      }
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    setProgress(Math.min(100, (video.currentTime / video.duration) * 100));
  };

  if (!isVisible) return null;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#000d1f] transition-opacity duration-500 ${
        isClosing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Fundo radial sutil combinando com as cores do laboratório */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(30,58,138,0.45)_0%,_#000b18_75%)] pointer-events-none" />

      {/* Vídeo de apresentação */}
      <video
        ref={videoRef}
        src="/assets/video_lab.mp4"
        playsInline
        preload="auto"
        onEnded={triggerFinish}
        onError={triggerFinish}
        onTimeUpdate={handleTimeUpdate}
        className="relative z-10 w-full h-full object-contain"
      />

      {/* Fallback caso o navegador bloqueie autoplay completamente */}
      {autoplayBlocked && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <button
            type="button"
            onClick={handleManualStart}
            className="flex items-center gap-3 px-7 py-4 rounded-2xl bg-white text-[#002147] font-black text-sm uppercase tracking-widest shadow-2xl hover:scale-105 transition-transform"
          >
            <i className="fas fa-play text-[#22c55e]"></i>
            Iniciar Apresentação
          </button>
        </div>
      )}

      {/* Controles discretos no canto */}
      <div className="absolute top-4 right-4 md:top-6 md:right-6 z-20 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleToggleMute}
          className="px-3.5 py-2 rounded-full bg-black/45 hover:bg-black/70 text-white/90 text-[11px] font-bold uppercase tracking-wider backdrop-blur-md border border-white/15 flex items-center gap-2 transition-all"
          title={isMuted ? 'Ativar som' : 'Silenciar'}
        >
          <i className={`fas ${isMuted ? 'fa-volume-xmark text-amber-400' : 'fa-volume-high text-[#22c55e]'}`}></i>
          <span className="hidden sm:inline">{isMuted ? 'Ativar som' : 'Som ligado'}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerFinish();
          }}
          className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold uppercase tracking-wider backdrop-blur-md border border-white/20 flex items-center gap-2 transition-all"
        >
          <span>Pular</span>
          <i className="fas fa-forward-step text-[10px]"></i>
        </button>
      </div>

      {/* Barra de progresso sutil na base */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15 z-20">
        <div
          className="h-full bg-gradient-to-r from-[#22c55e] via-emerald-400 to-blue-400 transition-[width] duration-150 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default IntroPresentation;
