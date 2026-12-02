import rawActivations from "../../activations_raw.json";

type RawActivation = {
  slug: string;
  description: string;
  coordinates: {
    x: number;
    y: number;
  } | null;
};

export type Activation = {
  slug: string;
  callsign: string;
  image: string;
  alt: string;
  location: string;
  dates: string;
  operator: string;
  dxcc: string;
  contacts: string;
  summary: string;
  notes: string[];
  qslNotes: string[];
  descriptionHtml: string;
  coordinates: {
    latitude: number;
    longitude: number;
  } | null;
  featured?: boolean;
};

const rawActivationBySlug = new Map(
  (rawActivations as RawActivation[]).map((activation) => [
    activation.slug,
    activation,
  ]),
);

function sourceDetails(slug: string) {
  const source = rawActivationBySlug.get(slug);

  return {
    descriptionHtml: source?.description ?? "",
    coordinates: source?.coordinates
      ? {
          latitude: source.coordinates.x,
          longitude: source.coordinates.y,
        }
      : null,
  };
}

export const activations: Activation[] = [
  {
    slug: "kh0f4hec",
    callsign: "KH0/F4HEC",
    image: "/images/activations/kh0-f4hec-user.webp",
    alt: "A weathered green bench overlooking an icy shoreline under an overcast sky",
    location:
      "Saipan, Garapan, Saipan Municipality, Northern Mariana Islands, 96950, United States",
    dates: "12/10/2015 - 12/13/2015",
    operator: "F4HEC",
    dxcc: "KH0",
    contacts: "21,309",
    summary:
      "A December 2015 Saipan operation during which typhoon damage changed the planned antenna setup.",
    notes: [
      "With the expected antennas unavailable after a recent typhoon, local operators helped set up wire dipoles on the hotel roof.",
      "The activation log records 21,309 contacts. The original report asks callers to use their full callsign, respect split operation and follow any geographic or callsign-specific instructions during pileups.",
    ],
    qslNotes: [
      "The original page lists direct QSL only, with a $2 contribution or valid IRC and a self-addressed stamped envelope.",
      "For stations worked on both KH0 and KH2, the source says one contribution may cover both requests when mailed together.",
      "The LoTW log was uploaded after the activation.",
    ],
    ...sourceDetails("kh0f4hec"),
    featured: true,
  },
  {
    slug: "fpf4hec",
    callsign: "FP/F4HEC",
    image: "/images/activations/fp-f4hec.webp",
    alt: "A snowy shoreline with gray ocean water and low island terrain",
    location:
      "Saint Pierre Island, Saint-Pierre, Saint Pierre and Miquelon, 97500, France",
    dates: "2/16/2025 - 2/25/2025",
    operator: "F4HEC",
    dxcc: "FP",
    contacts: "9,328",
    summary:
      "A solo Saint Pierre and Miquelon expedition planned around a portable station, winter travel and a substantial antenna loadout.",
    notes: [
      "The field report describes a 65 kg station and antenna setup, including a Yaesu FT-991A, JUMA 1000 amplifier, Hexbeam HD, wire dipoles and an 8 m telescopic mast.",
      "The equipment plan covered operation from 160 m through 6 m. The report also describes the multi-leg winter journey to Saint Pierre and help from local operators and friends.",
      "For pileups, the original operating note gives split guidance of up 5 kHz on SSB and up 1–3 kHz on CW, and asks callers to follow requested regions.",
    ],
    qslNotes: [
      "The original expedition page describes a €15 / US $15 sponsorship arrangement for a direct QSL card.",
      "Logs and the Club Log livestream were part of the expedition updates.",
    ],
    ...sourceDetails("fpf4hec"),
  },
  {
    slug: "to5fp",
    callsign: "TO5FP",
    image: "/images/activations/to5fp.webp",
    alt: "A snow-covered shoreline beneath a wide clouded sky",
    location: "Miquelon, Saint Pierre and Miquelon, France",
    dates: "9/11/2016 - 9/16/2016",
    operator: "F4HEC",
    dxcc: "N/A",
    contacts: "17,001",
    summary:
      "A team activation in Saint Pierre and Miquelon by four operators, with more than 17,000 contacts recorded.",
    notes: [
      "The expedition report names F4HEC, F1RAF, FK8IK and F5TMJ as the team. It describes activity from September 11 to 20, 2016, with an early departure from the island by boat.",
      "The activation record lists 17,001 contacts. The expedition page also describes a final night with a station active on 40 m.",
    ],
    qslNotes: [
      "The source lists LoTW and Club Log OQRS, with OQRS as the preferred QSL method.",
      "It asks operators not to send cards by post or through the bureau; the original OQRS instructions allowed bureau cards to be requested there.",
      "The source says the corrected log was uploaded to LoTW in October 2016.",
    ],
    ...sourceDetails("to5fp"),
  },
  {
    slug: "kh2f4hec",
    callsign: "KH2/F4HEC",
    image: "/images/activations/kh2-f4hec.webp",
    alt: "Snow-covered coastal shrubs beside the ocean",
    location: "Guam, Chalan Pago-Ordot Municipality, Guam, United States",
    dates: "12/3/2015 - 12/9/2015",
    operator: "F4HEC",
    dxcc: "KH2",
    contacts: "4,002",
    summary:
      "A Guam activation on OC-026 that logged more than 4,000 contacts with stations in 111 DXCC entities.",
    notes: [
      "The original update marks the Guam stay as complete before the operator travelled onward to Saipan for the KH0 activation.",
      "The report includes a meeting with local Guam operators and notes that the expedition was covered in a Japanese amateur-radio journal.",
      "The log was made available through Club Log, and the LoTW log was uploaded after the operation.",
    ],
    qslNotes: [
      "The source lists direct QSL only, with a $2 contribution or valid IRC and a self-addressed stamped envelope.",
      "A single contribution may cover both KH2 and KH0 requests when sent together.",
    ],
    ...sourceDetails("kh2f4hec"),
  },
  {
    slug: "muf4hec",
    callsign: "MU/F4HEC",
    image: "/images/activations/mu-f4hec.webp",
    alt: "A weathered green bench overlooking a frozen shoreline",
    location: "Guernsey, Castel, Guernsey",
    dates: "6/6/2015 - 1/11/2015 (as listed in the source record)",
    operator: "F4HEC",
    dxcc: "N/A",
    contacts: "23,392",
    summary:
      "A four-day Guernsey Island operation in June 2015, identified as IOTA EU-114 in the original note.",
    notes: [
      "The source's short field note says the island was activated over four days in June 2015.",
      "The structured source record lists the dates as 6/6/2015 to 1/11/2015, which conflicts with the June narrative; the record is shown here as published rather than silently corrected.",
    ],
    qslNotes: [],
    ...sourceDetails("muf4hec"),
  },
  {
    slug: "mjf4hec",
    callsign: "MJ/F4HEC",
    image: "/images/activations/mj-f4hec.webp",
    alt: "A sea urchin shell resting on a rock by the coast",
    location: "France",
    dates: "2/9/2015 - 2/12/2015",
    operator: "F4HEC",
    dxcc: "MJ",
    contacts: "0",
    summary:
      "The original MJ/F4HEC page contains an activation record but no written field report.",
    notes: [
      "The available source lists France, the operator callsign F4HEC, and an activation window of February 9–12, 2015.",
      "The source record reports zero contacts and provides no additional expedition narrative or QSL instructions.",
    ],
    qslNotes: [],
    ...sourceDetails("mjf4hec"),
  },
  {
    slug: "jd1box",
    callsign: "JD1BOX",
    image: "/images/activations/jd1box.webp",
    alt: "A bright green coastal house surrounded by winter snow",
    location: "Chichijima, Tokyo, 100-2101, Japan",
    dates: "2/7/2015 - 2/21/2015",
    operator: "JD1BOX",
    dxcc: "JD",
    contacts: "23,119",
    summary:
      "A Chichijima operation in the Ogasawara Islands, following a long licensing and travel-planning effort.",
    notes: [
      "The original report recounts how the Ogasawara trip took shape from late 2013, including help from Japanese amateur-radio contacts and a lengthy licensing process.",
      "The station operated from Chichijima, with the report describing the island journey and accommodation at a guesthouse associated with visiting radio amateurs.",
      "The activation record lists 23,119 contacts between February 7 and 21, 2015.",
    ],
    qslNotes: [
      "The source says no e-QSL and no French bureau; it lists direct QSL with two green stamps or a valid IRC and a self-addressed stamped envelope.",
      "The original page noted that LoTW confirmation was expected later.",
    ],
    ...sourceDetails("jd1box"),
  },
];

export const donors = [
  { callsign: "HE9BVS-SWL", name: "Rolf", date: "1/15/2026, 2:32:34 PM" },
  { callsign: "N2ZEN", name: "Adam", date: "12/10/2025, 4:13:08 PM" },
  { callsign: "FK8IK", name: "Michel", date: "6/16/2025, 9:57:46 PM" },
  { callsign: "MW0JZE", name: "Anthony - HEXBEAM owner", date: "3/14/2025, 1:26:00 PM" },
  { callsign: "13JON001", name: "Jonas", date: "3/12/2025, 10:10:25 PM" },
  { callsign: "5Z4PA", name: "Martin", date: "3/10/2025, 8:19:58 PM" },
  { callsign: "F6CVR", name: "Charles", date: "3/8/2025, 1:01:09 PM" },
  { callsign: "JH1VRB", name: "Tanaka", date: "3/5/2025, 1:01:32 PM" },
  { callsign: "G8OLA", name: "Ryan", date: "3/2/2025, 10:02:19 PM" },
  { callsign: "IK5JRQ", name: "Giuseppe", date: "3/2/2025, 10:02:06 PM" },
  { callsign: "IZ2TBP", name: "Maria", date: "3/2/2025, 10:01:48 PM" },
  { callsign: "KI4EO", name: "Joey", date: "3/2/2025, 10:01:00 PM" },
  { callsign: "F4JZX", name: "Al", date: "3/2/2025, 10:00:42 PM" },
  { callsign: "DD2SM", name: "Peter", date: "3/2/2025, 9:59:55 PM" },
  { callsign: "G6AD", name: "ADRIAN", date: "3/2/2025, 9:59:27 PM" },
  { callsign: "F4IQL", name: "Nicolas", date: "3/2/2025, 12:12:03 AM" },
  { callsign: "F1RAF", name: "Nicolas", date: "2/19/2025, 4:55:58 AM" },
  { callsign: "F4GVO", name: "Thierry", date: "2/18/2025, 3:48:24 PM" },
  { callsign: "F4LYI", name: "Fred", date: "2/18/2025, 3:41:31 PM" },
];
