"use client";

import Image from "next/image";
import { useState } from "react";

type StoryPhotoGalleryProps = {
  images: readonly { src: string; alt: string }[];
  title: string;
};

export default function StoryPhotoGallery({
  images,
  title,
}: StoryPhotoGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  function showPrevious() {
    setCurrentIndex((index) => (index - 1 + images.length) % images.length);
  }

  function showNext() {
    setCurrentIndex((index) => (index + 1) % images.length);
  }

  const currentImage = images[currentIndex];

  return (
    <section
      aria-label={`${title} photo gallery`}
      aria-roledescription="carousel"
      className="news-story-gallery"
      role="region"
    >
      <div className="news-story-gallery-frame">
        <Image
          alt={currentImage.alt}
          fill
          priority={currentIndex === 0}
          sizes="(max-width: 760px) 100vw, 1000px"
          src={currentImage.src}
          unoptimized
        />
        <button
          aria-label="Previous photo"
          className="news-story-gallery-arrow news-story-gallery-previous"
          onClick={showPrevious}
          type="button"
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          aria-label="Next photo"
          className="news-story-gallery-arrow news-story-gallery-next"
          onClick={showNext}
          type="button"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="news-story-gallery-pagination">
        <span aria-live="polite" className="news-story-gallery-count">
          Photo {currentIndex + 1} of {images.length}
        </span>
        <div aria-label="Choose a photo" className="news-story-gallery-dots">
          {images.map((image, index) => (
            <button
              aria-current={currentIndex === index ? "true" : undefined}
              aria-label={`Show photo ${index + 1} of ${images.length}`}
              className="news-story-gallery-dot"
              key={image.src}
              onClick={() => setCurrentIndex(index)}
              type="button"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
