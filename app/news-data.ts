export const newsPosts = [
  {
    slug: "vp0sg",
    title: "VP0SG",
    date: "January 15, 2026",
    category: "Travel",
    image: null,
    alt: "South Georgia and South Sandwich Islands amateur radio expedition",
  },
  {
    slug: "last-post-fp",
    title: "Last post FP",
    date: "March 2, 2025",
    category: "Travel",
    image: "/images/news/hexbeam-in-the-field.webp",
    alt: "A Hexbeam antenna set up beside a snowy field",
  },
  {
    slug: "to-be-continued",
    title: "To be continued",
    date: "March 2, 2025",
    category: "Travel",
    image: "/images/news/winter-footprints.webp",
    alt: "Footprints crossing a snow-covered field at night",
  },
  {
    slug: "folowing-3",
    title: "Folowing 3",
    date: "March 2, 2025",
    category: "Travel",
    image: "/images/news/winter-antenna-mast.webp",
    alt: "A tall antenna mast rising above a snowy hedge",
  },
  {
    slug: "travel-following-previous-post",
    title: "Travel following previous post",
    date: "March 2, 2025",
    category: "Travel",
    image: "/images/news/airport-cockpit-visit.webp",
    alt: "Frederic visiting an aircraft cockpit during his journey home",
  },
  {
    slug: "fp-f4hec-suite-et-fin",
    title: "FP/F4HEC - Suite et fin",
    date: "March 2, 2025",
    category: "Travel",
    image: "/images/news/winter-island-coast.webp",
    alt: "The winter coastline of Saint Pierre and Miquelon",
  },
  {
    slug: "fp-f4hec-feb-20-update",
    title: "FP/F4HEC",
    date: "February 20, 2025",
    category: "Travel",
    image: "/images/news/fp-f4hec-feb-20-update.webp",
    alt: "Two men smiling together at a cafe, with one waving at the camera",
  },
  {
    slug: "fp-f4hec-feb-20-field-notes",
    title: "FP/F4HEC",
    date: "February 20, 2025",
    category: "Travel",
    image: "/images/news/radio-travel-case.webp",
    alt: "Portable radio and antenna equipment packed for travel",
  },
  {
    slug: "fp-f4hec-feb-19-arrival",
    title: "FP/F4HEC",
    date: "February 19, 2025",
    category: "Travel",
    image: "/images/news/field-wire-antenna.webp",
    alt: "A wire antenna being set up in the snowy field",
  },
] as const;

export const newsVideos: Record<string, string> = {
  "last-post-fp": "https://www.youtube.com/embed/SCNDHWb3IF8?showinfo=0",
};

export const newsGalleries: Record<
  string,
  readonly { src: string; alt: string }[]
> = {
  "folowing-3": [
    {
      src: "/images/news/folowing-3-01.webp",
      alt: "A tall antenna mast against the winter sky in Saint Pierre",
    },
    {
      src: "/images/news/folowing-3-02.webp",
      alt: "A close-up of a coaxial cable choke used in the radio station",
    },
    {
      src: "/images/news/folowing-3-03.webp",
      alt: "A Hexbeam antenna installed above a snowy garden",
    },
  ],
  "travel-following-previous-post": [
    {
      src: "/images/news/travel-following-01.webp",
      alt: "Frederic sitting in an aircraft cockpit during his journey home",
    },
    {
      src: "/images/news/travel-following-02.webp",
      alt: "Frederic meeting two travelers during his airport stop",
    },
    {
      src: "/images/news/travel-following-03.webp",
      alt: "Frederic with a friend at the airport",
    },
  ],
  "fp-f4hec-suite-et-fin": [
    {
      src: "/images/news/suite-et-fin-01.webp",
      alt: "Snow-covered shoreline on Saint Pierre",
    },
    {
      src: "/images/news/suite-et-fin-02.webp",
      alt: "Historic cannon beside the coast",
    },
    {
      src: "/images/news/suite-et-fin-03.webp",
      alt: "Saint Pierre and Miquelon vehicle registration plate",
    },
    {
      src: "/images/news/suite-et-fin-04.webp",
      alt: "Snow-covered coastal bench",
    },
    {
      src: "/images/news/suite-et-fin-05.webp",
      alt: "Frozen pools along the island coast",
    },
    {
      src: "/images/news/suite-et-fin-06.webp",
      alt: "A green house in the winter landscape",
    },
    {
      src: "/images/news/suite-et-fin-07.webp",
      alt: "Snowy coastline under an overcast sky",
    },
    {
      src: "/images/news/suite-et-fin-08.webp",
      alt: "Low coastal vegetation beside the water",
    },
    {
      src: "/images/news/suite-et-fin-09.webp",
      alt: "A sea urchin shell on a coastal rock",
    },
    {
      src: "/images/news/suite-et-fin-10.webp",
      alt: "Winter surf along the rocky shore",
    },
    {
      src: "/images/news/suite-et-fin-11.webp",
      alt: "View of Saint Pierre from above",
    },
    {
      src: "/images/news/suite-et-fin-12.webp",
      alt: "Hexbeam antenna at sunset",
    },
    {
      src: "/images/news/suite-et-fin-13.webp",
      alt: "A snowy shoreline beneath cloudy skies",
    },
  ],
  "fp-f4hec-feb-20-field-notes": [
    {
      src: "/images/news/fp-f4hec-field-01.webp",
      alt: "The packed antenna mast and radio equipment in a travel case",
    },
    {
      src: "/images/news/fp-f4hec-field-02.webp",
      alt: "Portable radio equipment and antenna accessories packed for travel",
    },
  ],
  "fp-f4hec-feb-19-arrival": [
    {
      src: "/images/news/fp-f4hec-arrival-01.webp",
      alt: "The snowy landscape viewed during the FP/F4HEC arrival",
    },
    {
      src: "/images/news/fp-f4hec-arrival-02.webp",
      alt: "Antenna mast standing above the snowy garden at Saint Pierre",
    },
  ],
} as const;
