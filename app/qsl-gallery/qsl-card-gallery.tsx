"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { qslCards as defaultCards } from "./data";

export default function QslCardGallery({
  cards = defaultCards,
  title = "QSL Card Gallery",
}: {
  cards?: readonly { callsign: string; date: string; src: string; alt: string }[];
  title?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeCard = activeIndex === null ? null : cards[activeIndex];

  useEffect(() => {
    if (activeIndex === null) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((index) =>
          index === null ? null : (index - 1 + cards.length) % cards.length,
        );
      } else if (event.key === "ArrowRight") {
        setActiveIndex((index) =>
          index === null ? null : (index + 1) % cards.length,
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex]);

  function showPrevious() {
    setActiveIndex((index) =>
      index === null ? null : (index - 1 + cards.length) % cards.length,
    );
  }

  function showNext() {
    setActiveIndex((index) =>
      index === null ? null : (index + 1) % cards.length,
    );
  }

  return (
    <>
      <section className="qsl-gallery-section" aria-labelledby="qsl-gallery-title">
        <div className="qsl-gallery-inner">
          <header className="qsl-gallery-heading">
            <p className="eyebrow">F4HEC</p>
            <h1 id="qsl-gallery-title">{title}</h1>
          </header>
          <div className="qsl-card-grid">
            {cards.map((card, index) => (
              <article className="qsl-card" key={card.src}>
                <button
                  aria-label={`View ${card.callsign} QSL card`}
                  className="qsl-card-image-button"
                  onClick={() => setActiveIndex(index)}
                  type="button"
                >
                  <Image
                    alt={`QSL Card - ${card.callsign}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 25vw"
                    src={card.src}
                  />
                </button>
                <div className="qsl-card-caption">
                  <h2>{card.callsign}</h2>
                  <time>{card.date}</time>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activeCard && (
        <div
          className="qsl-lightbox"
          onClick={() => setActiveIndex(null)}
          role="presentation"
        >
          <section
            aria-label={`${activeCard.callsign} QSL card viewer`}
            aria-modal="true"
            className="qsl-lightbox-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="qsl-lightbox-image">
              <Image
                alt={activeCard.alt}
                fill
                priority
                sizes="(max-width: 760px) 94vw, 1100px"
                src={activeCard.src}
              />
            </div>
            <button
              aria-label="Close image viewer"
              className="qsl-lightbox-close"
              onClick={() => setActiveIndex(null)}
              type="button"
            >
              ×
            </button>
            <button
              aria-label="Previous QSL card"
              className="qsl-lightbox-arrow qsl-lightbox-previous"
              onClick={showPrevious}
              type="button"
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              aria-label="Next QSL card"
              className="qsl-lightbox-arrow qsl-lightbox-next"
              onClick={showNext}
              type="button"
            >
              <span aria-hidden="true">›</span>
            </button>
            <p className="qsl-lightbox-caption">
              {activeCard.callsign} · {activeIndex! + 1} of {cards.length}
            </p>
          </section>
        </div>
      )}
    </>
  );
}
