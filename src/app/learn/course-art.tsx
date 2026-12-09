"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

/**
 * A course's card picture (public/course-art/<slug>.jpg, Spanish version
 * <slug>.es.jpg). Lottie courses get a solid color card with the course name
 * inside the art (scripts/course-cards). If the Spanish picture is missing it
 * falls back to English; if there is no picture at all, a soft mist panel with
 * a sparkle.
 */
export function CourseArt({
  slug,
  es = false,
  title,
  className = "",
}: {
  slug: string;
  /** Show the Spanish card (course name in Spanish). */
  es?: boolean;
  /** The course name, read out by screen readers (the art has it built in). */
  title?: string;
  className?: string;
}) {
  const [step, setStep] = useState(es ? 0 : 1); // 0 = Spanish, 1 = English, 2 = none
  const src = step === 0 ? `/course-art/${slug}.es.jpg` : `/course-art/${slug}.jpg`;
  return (
    <div className={`relative overflow-hidden bg-mist ${className}`}>
      {step === 2 ? (
        <span aria-hidden className="absolute inset-0 grid place-items-center text-3xl text-lilac">
          ✦
        </span>
      ) : (
        <img
          key={src}
          src={src}
          alt={title ?? ""}
          width={944}
          height={590}
          loading="lazy"
          onError={() => setStep((s) => s + 1)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}
