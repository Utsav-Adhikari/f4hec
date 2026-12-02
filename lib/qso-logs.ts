export type QsoLogEntry = {
  id: string;
  date: string;
  time: string;
  callsign: string;
  myCallsign: string;
  dxccEntity: string;
  band: string;
  frequency: string;
  mode: string;
  rstSent: string;
  rstReceived: string;
  grid: string;
  country: string;
  name: string;
  comment: string;
};

export type QsoLogsContent = {
  records: QsoLogEntry[];
};

const textLimits: Record<Exclude<keyof QsoLogEntry, "id">, number> = {
  date: 10,
  time: 8,
  callsign: 20,
  myCallsign: 20,
  dxccEntity: 80,
  band: 12,
  frequency: 16,
  mode: 20,
  rstSent: 12,
  rstReceived: 12,
  grid: 12,
  country: 80,
  name: 100,
  comment: 500,
};

function isValidDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day)
  );
}

export function validateQsoLogs(value: unknown):
  | { ok: true; records: QsoLogEntry[] }
  | { ok: false; error: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "QSO log data must be an object." };
  }
  const records = (value as { records?: unknown }).records;
  if (!Array.isArray(records)) {
    return { ok: false, error: "QSO log records must be a list." };
  }
  if (records.length > 100000) {
    return { ok: false, error: "A logbook can contain up to 100,000 contacts." };
  }

  const ids = new Set<string>();
  const normalized: QsoLogEntry[] = [];
  for (const [index, raw] of records.entries()) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { ok: false, error: `Contact ${index + 1} is invalid.` };
    }

    const row = raw as Record<string, unknown>;
    const fields = Object.keys(textLimits) as (keyof typeof textLimits)[];
    if (typeof row.id !== "string" || row.id.length < 1 || row.id.length > 80) {
      return { ok: false, error: `Contact ${index + 1} has an invalid ID.` };
    }
    if (ids.has(row.id)) {
      return { ok: false, error: `Contact ${index + 1} has a duplicate ID.` };
    }
    ids.add(row.id);

    const contact = { id: row.id } as QsoLogEntry;
    for (const field of fields) {
      const fieldValue =
        row[field] === undefined &&
        (field === "myCallsign" || field === "dxccEntity")
          ? ""
          : row[field];
      if (typeof fieldValue !== "string") {
        return { ok: false, error: `Contact ${index + 1} has an invalid ${field}.` };
      }
      const normalizedValue = fieldValue.trim();
      if (normalizedValue.length > textLimits[field]) {
        return {
          ok: false,
          error: `Contact ${index + 1} has a ${field} value that is too long.`,
        };
      }
      contact[field] = normalizedValue;
    }

    if (!contact.callsign || !/^[a-z0-9/.-]+$/i.test(contact.callsign)) {
      return { ok: false, error: `Contact ${index + 1} needs a valid callsign.` };
    }
    if (!isValidDate(contact.date)) {
      return { ok: false, error: `Contact ${index + 1} needs a valid QSO date.` };
    }
    if (contact.time) {
      const timeMatch = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(contact.time);
      if (
        !timeMatch ||
        Number(timeMatch[1]) > 23 ||
        Number(timeMatch[2]) > 59 ||
        Number(timeMatch[3] ?? 0) > 59
      ) {
        return { ok: false, error: `Contact ${index + 1} has an invalid UTC time.` };
      }
    }
    if (
      contact.frequency &&
      !/^\d{1,5}(?:\.\d{1,6})?$/.test(contact.frequency)
    ) {
      return { ok: false, error: `Contact ${index + 1} has an invalid frequency.` };
    }
    contact.callsign = contact.callsign.toUpperCase();
    contact.myCallsign = contact.myCallsign.toUpperCase();
    contact.dxccEntity = contact.dxccEntity.toUpperCase();
    contact.band = contact.band.toUpperCase();
    contact.mode = contact.mode.toUpperCase();
    contact.grid = contact.grid.toUpperCase();
    normalized.push(contact);
  }

  return { ok: true, records: normalized };
}

function newId() {
  return crypto.randomUUID();
}

function parseAdifDate(value: string) {
  if (!/^\d{8}$/.test(value)) return "";
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

function parseAdifTime(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 4) return "";
  const hours = digits.slice(0, 2);
  const minutes = digits.slice(2, 4);
  const seconds = digits.slice(4, 6);
  return `${hours}:${minutes}${seconds ? `:${seconds}` : ""}`;
}

export function parseAdif(text: string) {
  const imported: QsoLogEntry[] = [];
  let fields: Record<string, string> = {};
  let cursor = 0;
  let skipped = 0;

  function finishRecord() {
    if (Object.keys(fields).length === 0) return;
    const date = parseAdifDate(fields.QSO_DATE ?? fields.QSO_DATE_OFF ?? "");
    const callsign = (fields.CALL ?? "").trim().toUpperCase();
    if (!date || !callsign) {
      skipped += 1;
      fields = {};
      return;
    }
    const entry: QsoLogEntry = {
      id: newId(),
      date,
      time: parseAdifTime(fields.TIME_ON ?? ""),
      callsign,
      myCallsign: (fields.STATION_CALLSIGN ?? "").trim().toUpperCase(),
      dxccEntity: (fields.DXCC_ENTITY ?? "").trim().toUpperCase(),
      band: (fields.BAND ?? "").trim().toUpperCase(),
      frequency: (fields.FREQ ?? "").trim(),
      mode: (fields.SUBMODE ?? fields.MODE ?? "").trim().toUpperCase(),
      rstSent: (fields.RST_SENT ?? "").trim(),
      rstReceived: (fields.RST_RCVD ?? "").trim(),
      grid: (fields.GRIDSQUARE ?? "").trim().toUpperCase(),
      country: (fields.COUNTRY ?? "").trim(),
      name: (fields.NAME ?? "").trim(),
      comment: (fields.COMMENT ?? "").trim(),
    };
    const result = validateQsoLogs({ records: [entry] });
    if (result.ok) {
      imported.push(result.records[0]);
    } else {
      skipped += 1;
    }
    fields = {};
  }

  while (cursor < text.length) {
    const open = text.indexOf("<", cursor);
    if (open < 0) break;
    const close = text.indexOf(">", open + 1);
    if (close < 0) break;
    const tag = text.slice(open + 1, close).trim();
    const normalizedTag = tag.toUpperCase();
    cursor = close + 1;

    if (normalizedTag === "EOR") {
      finishRecord();
      continue;
    }
    if (normalizedTag === "EOH") continue;

    const descriptor = /^([A-Z0-9_]+):(\d+)(?::[^>]*)?$/i.exec(tag);
    if (!descriptor) continue;
    const length = Number(descriptor[2]);
    const value = text.slice(cursor, cursor + length);
    cursor += length;
    fields[descriptor[1].toUpperCase()] = value;
  }

  finishRecord();
  return { records: imported, skipped };
}

function adifField(name: string, value: string) {
  if (!value) return "";
  return `<${name}:${value.length}>${value} `;
}

export function serializeAdif(records: QsoLogEntry[]) {
  const header = "<ADIF_VER:5>3.1.4 <PROGRAMID:5>F4HEC <EOH>\n";
  const body = records
    .map((record) => {
      const date = record.date.replace(/-/g, "");
      const time = record.time.replace(/:/g, "");
      const timeOn = time ? time.padEnd(6, "0") : "";
      return [
        adifField("CALL", record.callsign),
        adifField("STATION_CALLSIGN", record.myCallsign),
        adifField("DXCC_ENTITY", record.dxccEntity),
        adifField("QSO_DATE", date),
        adifField("TIME_ON", timeOn),
        adifField("BAND", record.band),
        adifField("FREQ", record.frequency),
        adifField("MODE", record.mode),
        adifField("RST_SENT", record.rstSent),
        adifField("RST_RCVD", record.rstReceived),
        adifField("GRIDSQUARE", record.grid),
        adifField("COUNTRY", record.country),
        adifField("NAME", record.name),
        adifField("COMMENT", record.comment),
        "<EOR>\n",
      ].join("");
    })
    .join("");
  return header + body;
}
