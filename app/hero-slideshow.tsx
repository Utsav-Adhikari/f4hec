"use client";

import { useEffect, useState } from "react";

const photos = [
  "/images/hero/countryside-house.jpg",
  "/images/hero/poppy-field.jpg",
  "/images/hero/evening-sky.jpg",
  "/images/hero/field-flowers.jpg",
  "/images/hero/sunflowers.jpg",
  "/images/hero/willow-and-rainbow.jpg",
];

export default function HeroSlideshow() {
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActivePhoto((current) => (current + 1) % photos.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, []);

  function showPreviousPhoto() {
    setActivePhoto((current) => (current - 1 + photos.length) % photos.length);
  }

  function showNextPhoto() {
    setActivePhoto((current) => (current + 1) % photos.length);
  }

  return (
    <>
      <div
        className="hero-image"
        role="img"
        aria-label="A slideshow of countryside, flower, and garden photographs"
      >
        {photos.map((photo, index) => (
          <span
            aria-hidden="true"
            className={`hero-photo${index === activePhoto ? " hero-photo--active" : ""}`}
            key={photo}
            style={{ backgroundImage: `url('${photo}')` }}
          />
        ))}
      </div>
      <button
        aria-label="Previous hero image"
        className="hero-arrow hero-arrow--previous"
        onClick={showPreviousPhoto}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <button
        aria-label="Next hero image"
        className="hero-arrow hero-arrow--next"
        onClick={showNextPhoto}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </>
  );
}
