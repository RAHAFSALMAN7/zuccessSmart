"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./ZuccessShowcaseVideos.module.css";

const SOURCES = [
  "/videos/IMG_4615.mp4",
  "/videos/IMG_4617.mp4",
  "/videos/IMG_4618.mp4",
  "/videos/IMG_4619.mp4",
];

const SEEK_STEP = 5;
const VOLUME_STEP = 0.2;

function useFadeUp(threshold = 0.12) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

function IconSeekBack() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <polygon points="11 19 2 12 11 5 11 19" />
      <polygon points="22 19 13 12 22 5 22 19" />
    </svg>
  );
}

function IconSeekForward() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <polygon points="13 19 22 12 13 5 13 19" />
      <polygon points="2 19 11 12 2 5 2 19" />
    </svg>
  );
}

function IconVolumeDown() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  );
}

function IconVolumeUp() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function IconPlay() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}

function IconPause() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function VideoPhoneBlock({ src, liveLabel, controlLabels }) {
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const seek = useCallback((delta) => {
    const video = videoRef.current;
    if (!video) return;
    const next = video.currentTime + delta;
    const max = Number.isFinite(video.duration) ? video.duration : next;
    video.currentTime = Math.max(0, Math.min(max, next));
  }, []);

  const volumeDown = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.muted) return;
    const next = video.volume - VOLUME_STEP;
    if (next <= 0) {
      video.volume = 0;
      video.muted = true;
    } else {
      video.volume = next;
    }
  }, []);

  const volumeUp = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted) {
      video.muted = false;
      video.volume = VOLUME_STEP;
      return;
    }
    video.volume = Math.min(1, video.volume + VOLUME_STEP);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    setIsPlaying(!video.paused);
    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, [src]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPausedRef.current) {
            video.play().catch(() => {});
          }
        } else {
          video.pause();
        }
      },
      { threshold: 0.2, rootMargin: "60px 0px" }
    );

    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className={styles.phone}>
        <div className={styles.notch} aria-hidden />
        <div ref={wrapRef} className={styles.screen}>
          <video ref={videoRef} muted loop playsInline preload="none" className={styles.videoEl}>
            <source src={src} type="video/mp4" />
          </video>
          <div className={styles.playHint} aria-hidden>
            <span className={styles.playDot} />
            {liveLabel}
          </div>
        </div>
        <div className={styles.sheen} aria-hidden />
      </div>
      <div className={styles.controlBar} dir="ltr">
        <button type="button" className={styles.controlBtn} onClick={() => seek(-SEEK_STEP)} aria-label={controlLabels.seekBack}>
          <IconSeekBack />
        </button>
        <button
          type="button"
          className={`${styles.controlBtn} ${styles.controlBtnPrimary}`}
          onClick={togglePlay}
          aria-label={isPlaying ? controlLabels.pause : controlLabels.play}
        >
          {isPlaying ? <IconPause /> : <IconPlay />}
        </button>
        <button type="button" className={styles.controlBtn} onClick={() => seek(SEEK_STEP)} aria-label={controlLabels.seekForward}>
          <IconSeekForward />
        </button>
        <button type="button" className={styles.controlBtn} onClick={volumeDown} aria-label={controlLabels.volumeDown}>
          <IconVolumeDown />
        </button>
        <button type="button" className={styles.controlBtn} onClick={volumeUp} aria-label={controlLabels.volumeUp}>
          <IconVolumeUp />
        </button>
      </div>
    </>
  );
}

export default function ZuccessShowcaseVideos({
  headline,
  subtitle,
  liveLabel = "Live",
  controlLabels = {
    seekBack: "Skip back 5 seconds",
    seekForward: "Skip forward 5 seconds",
    play: "Play",
    pause: "Pause",
    volumeDown: "Volume down",
    volumeUp: "Volume up",
  },
}) {
  const { prefix, accent, suffix } = headline;
  const [headRef, headVisible] = useFadeUp(0.15);
  const [gridRef, gridVisible] = useFadeUp(0.08);

  return (
    <section className={styles.section} id="showcase" aria-labelledby="showcase-heading">
      <div className={styles.inner}>
        <div
          ref={headRef}
          className={styles.headline}
          style={{
            opacity: headVisible ? 1 : 0,
            transform: headVisible ? "translateY(0)" : "translateY(26px)",
            transition: "opacity 0.75s cubic-bezier(0.4, 0, 0.2, 1), transform 0.75s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <h2 id="showcase-heading">
            {prefix}
            <span>{accent}</span>
            {suffix}
          </h2>
          {subtitle ? <p className={styles.sub}>{subtitle}</p> : null}
        </div>

        <div
          ref={gridRef}
          className={styles.grid}
          style={{
            opacity: gridVisible ? 1 : 0,
            transform: gridVisible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.1s, transform 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.1s",
          }}
        >
          {SOURCES.map((src) => (
            <div key={src} className={styles.card}>
              <div className={styles.cardInner}>
                <VideoPhoneBlock src={src} liveLabel={liveLabel} controlLabels={controlLabels} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
