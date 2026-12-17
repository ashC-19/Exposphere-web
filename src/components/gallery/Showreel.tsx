"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * Click-to-load showreel (Q-5.5-2): a poster and a play button; the privacy-enhanced YouTube player is added only after
 * the click (no YouTube request or cookie before), with captions on and no autoplay.
 */
export function Showreel({ videoId, title, poster }: { videoId: string; title: string; poster: { src: string } }) {
  if (!VIDEO_ID.test(videoId)) throw new Error("Invalid YouTube video id");
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-feature bg-midnight">
        {playing ? (
          <iframe
            ref={frame}
            title={title}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?cc_load_policy=1&rel=0`}
            allow="encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" aria-label={`Play the showreel: ${title}`} onClick={() => setPlaying(true)} className="group absolute inset-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
            <Image src={poster.src} alt="" fill sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
            <span className="absolute inset-0 bg-midnight/40" aria-hidden="true" />
            <span className="absolute left-1/2 top-1/2 inline-flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-midnight transition-transform duration-200 ease-brand group-hover:scale-105">
              <Play aria-hidden="true" size={32} strokeWidth={1.75} />
            </span>
          </button>
        )}
      </div>
      <p className="text-small text-slate-on-light">Playing loads a YouTube player from youtube-nocookie.com; YouTube may then set cookies.</p>
    </div>
  );
}
