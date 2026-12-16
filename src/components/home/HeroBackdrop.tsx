"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type HeroPhoto = { src: string; alt: string; uploaded: boolean; position: string };

/** Two stacked photos: the second fades in once the visitor has scrolled a little into the hero. */
export function HeroBackdrop({ photos }: { photos: [HeroPhoto, HeroPhoto] }) {
  const markRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const mark = markRef.current;
    if (!mark) return;
    const observer = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    observer.observe(mark);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={markRef} aria-hidden="true" className="absolute top-32 h-px w-px" />
      {photos.map((photo, index) => (
        <Image
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          fill
          priority={index === 0}
          // Admin uploads redirect to signed storage URLs, which the image optimizer cannot follow.
          unoptimized={photo.uploaded}
          sizes="100vw"
          className={cn(
            "object-cover transition-opacity duration-1000 ease-in-out motion-reduce:transition-none",
            photo.position,
            index === 1 && !scrolled && "opacity-0",
          )}
        />
      ))}
    </>
  );
}
