"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  parseAdif,
  serializeAdif,
  type QsoLogEntry,
} from "../../lib/qso-logs";

type ActionState = {
  error?: string;
  message?: string;
};

type SaveAction = (
  state: ActionState | undefined,
  formData: FormData,
) => Promise<ActionState | undefined>;

const pageSize = 25;
const standardBands = [
  "160M",
  "80M",
  "40M",
  "30M",
  "20M",
  "17M",
  "15M",
  "12M",
  "10M",
  "6M",
  "2M",
  "70CM",
  "OTHER",
];
const standardModes = [
  "CW",
  "SSB",
  "FT8",
  "RTTY",
  "PSK31",
  "FM",
  "AM",
  "DIGI",
  "OTHER",
];

function blankEntry(): Omit<QsoLogEntry, "id"> {
  return {
    date: "",
    time: "",
    callsign: "",
    myCallsign: "",
    dxccEntity: "",
    band: "",
    frequency: "",
    mode: "",
    rstSent: "",
    rstReceived: "",
    grid: "",
    country: "",
    name: "",
    comment: "",
  };
}

function duplicateKey(entry: QsoLogEntry) {
  return [
    entry.callsign.toUpperCase(),
    entry.date,
    entry.time,
    entry.band.toUpperCase(),
    entry.mode.toUpperCase(),
  ].join("|");
}

function downloadAdif(records: QsoLogEntry[]) {
  const blob = new Blob([serializeAdif(records)], {
    type: "application/octet-stream",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `f4hec-qso-logs-${new Date().toISOString().slice(0, 10)}.adi`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function QsoLogManager({
  initialRecords,
  saveAction,
}: {
  initialRecords: QsoLogEntry[];
  saveAction: SaveAction;
}) {
  const [state, formAction, pending] = useActionState(saveAction, undefined);
  const [records, setRecords] = useState(initialRecords);
  const [search, setSearch] = useState("");
  const [bandFilter, setBandFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editingId, setEditingId] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formEntry, setFormEntry] = useState(blankEntry);
  const [importStatus, setImportStatus] = useState("");
  const [importError, setImportError] = useState("");
  const [importing, setImporting] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);
  const saveFormRef = useRef<HTMLFormElement>(null);
  const submitAfterUpdate = useRef(false);

  useEffect(() => {
    if (submitAfterUpdate.current) {
      submitAfterUpdate.current = false;
      saveFormRef.current?.requestSubmit();
    }
  }, [records]);

  useEffect(() => {
    if (isFormOpen) {
      document.getElementById("qso-entry-form")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [isFormOpen]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return records
      .filter((record) => {
        const matchesSearch =
          !query ||
          Object.values(record).some((value) =>
            value.toLocaleLowerCase().includes(query),
          );
        return (
          matchesSearch &&
          (!dateFilter || record.date === dateFilter) &&
          (!bandFilter || record.band === bandFilter) &&
          (!modeFilter || record.mode === modeFilter)
        );
      })
      .sort((a, b) =>
        `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`),
      );
  }, [records, search, dateFilter, bandFilter, modeFilter]);

  const bands = useMemo(
    () => [...new Set(records.map((record) => record.band).filter(Boolean))].sort(),
    [records],
  );
  const modes = useMemo(
    () => [...new Set(records.map((record) => record.mode).filter(Boolean))].sort(),
    [records],
  );
  const filterBands = useMemo(
    () => [...new Set([...standardBands, ...bands])],
    [bands],
  );
  const filterModes = useMemo(
    () => [...new Set([...standardModes, ...modes])],
    [modes],
  );
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const visibleRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  function persist(nextRecords: QsoLogEntry[]) {
    submitAfterUpdate.current = true;
    setRecords(nextRecords);
    setCurrentPage(1);
    setImportStatus("");
    setImportError("");
  }

  function resetForm() {
    setEditingId("");
    setFormEntry(blankEntry());
    setIsFormOpen(false);
  }

  function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const callsign = formEntry.callsign.trim().toUpperCase();
    if (!callsign || !formEntry.date) return;
    const existing = editingId
      ? records.find((record) => record.id === editingId)
      : undefined;
    const entry: QsoLogEntry = {
      ...formEntry,
      id: editingId || crypto.randomUUID(),
      callsign,
      myCallsign: formEntry.myCallsign.trim().toUpperCase(),
      dxccEntity: formEntry.dxccEntity.trim().toUpperCase(),
      band: formEntry.band.trim().toUpperCase(),
      mode: formEntry.mode.trim().toUpperCase(),
      grid: formEntry.grid.trim().toUpperCase(),
      country: formEntry.country.trim(),
      name: formEntry.name.trim(),
      comment: formEntry.comment.trim(),
    };
    const nextRecords = existing
      ? records.map((record) => (record.id === editingId ? entry : record))
      : [entry, ...records];
    persist(nextRecords);
    resetForm();
  }

  function editEntry(entry: QsoLogEntry) {
    setEditingId(entry.id);
    setIsFormOpen(true);
    setFormEntry({
      date: entry.date,
      time: entry.time,
      callsign: entry.callsign,
      myCallsign: entry.myCallsign,
      dxccEntity: entry.dxccEntity,
      band: entry.band,
      frequency: entry.frequency,
      mode: entry.mode,
      rstSent: entry.rstSent,
      rstReceived: entry.rstReceived,
      grid: entry.grid,
      country: entry.country,
      name: entry.name,
      comment: entry.comment,
    });
    document.getElementById("qso-entry-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function deleteEntry(entry: QsoLogEntry) {
    if (!window.confirm(`Delete the QSO with ${entry.callsign}?`)) return;
    persist(records.filter((record) => record.id !== entry.id));
    if (editingId === entry.id) resetForm();
  }

  async function importAdif(file: File | undefined) {
    setImportStatus("");
    setImportError("");
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setImportError("Choose an ADIF file smaller than 5 MB.");
      return;
    }

    setImporting(true);
    try {
      const parsed = parseAdif(await file.text());
      if (parsed.records.length === 0) {
        setImportError("No valid QSO records were found in that ADIF file.");
        return;
      }

      const known = new Set(records.map(duplicateKey));
      const additions = parsed.records.filter((record) => {
        const key = duplicateKey(record);
        if (known.has(key)) return false;
        known.add(key);
        return true;
      });
      if (additions.length === 0) {
        setImportStatus("All contacts in this ADIF file are already in the logbook.");
        return;
      }
      persist([...records, ...additions]);
      setImportStatus(
        `Imported ${additions.length.toLocaleString()} contact(s).${
          parsed.skipped ? ` Skipped ${parsed.skipped} incomplete record(s).` : ""
        }`,
      );
    } catch {
      setImportError("The ADIF file could not be read.");
    } finally {
      setImporting(false);
      if (importInputRef.current) importInputRef.current.value = "";
    }
  }

  return (
    <section
      className={`qso-log-manager${isFormOpen ? " qso-log-manager--form" : ""}`}
      aria-labelledby="dashboard-qso-title"
    >
      <header className="qso-log-heading">
        <h1 id="dashboard-qso-title">
          {editingId ? "Edit QSO Log" : isFormOpen ? "Add QSO Log" : "Manage QSO Logs"}
        </h1>
        <div className="qso-log-heading-actions">
          {isFormOpen ? (
            <button
              className="qso-log-text-button"
              onClick={resetForm}
              type="button"
            >
              Cancel
            </button>
          ) : (
            <>
              <button
                className="qso-log-primary-button"
                disabled={pending || importing}
                onClick={() => {
                  resetForm();
                  setIsFormOpen(true);
                }}
                aria-controls="qso-entry-form"
                aria-expanded={isFormOpen}
                type="button"
              >
                + Add QSO Log
              </button>
              <details className="qso-log-tools">
                <summary>Import / export</summary>
                <div className="qso-log-tools-panel">
                  <input
                    accept=".adi,.adif,.txt"
                    aria-label="Import ADIF log"
                    className="qso-log-file-input"
                    disabled={pending || importing}
                    onChange={(event) =>
                      void importAdif(event.currentTarget.files?.[0])
                    }
                    ref={importInputRef}
                    type="file"
                  />
                  <button
                    className="qso-log-secondary-button"
                    disabled={pending || importing}
                    onClick={() => importInputRef.current?.click()}
                    type="button"
                  >
                    {importing ? "Importing..." : "Import ADIF"}
                  </button>
                  <button
                    className="qso-log-secondary-button"
                    disabled={pending || records.length === 0}
                    onClick={() => downloadAdif(records)}
                    type="button"
                  >
                    Export ADIF
                  </button>
                </div>
              </details>
            </>
          )}
        </div>
      </header>

      <form
        action={formAction}
        className="qso-log-save-form"
        ref={saveFormRef}
      >
        <input
          name="qsoLogsJson"
          type="hidden"
          value={JSON.stringify({ records })}
        />
      </form>

      {state?.error && (
        <p className="dashboard-feedback dashboard-feedback--error" role="alert">
          {state.error}
        </p>
      )}
      {state?.message && (
        <p className="dashboard-feedback" role="status">{state.message}</p>
      )}
      {importError && (
        <p className="dashboard-feedback dashboard-feedback--error" role="alert">
          {importError}
        </p>
      )}
      {importStatus && <p className="dashboard-feedback" role="status">{importStatus}</p>}

      <section
        className="qso-entry-panel"
        hidden={!isFormOpen}
        id="qso-entry-form"
      >
        <form className="qso-entry-grid" onSubmit={saveEntry}>
          <label>
            Date
            <input
              onChange={(event) =>
                setFormEntry({ ...formEntry, date: event.target.value })
              }
              required
              type="date"
              value={formEntry.date}
            />
          </label>
          <label>
            Time
            <input
              onChange={(event) =>
                setFormEntry({ ...formEntry, time: event.target.value })
              }
              step="1"
              type="time"
              value={formEntry.time}
            />
          </label>
          <label>
            Band
            <input
              list="qso-band-options"
              onChange={(event) =>
                setFormEntry({ ...formEntry, band: event.target.value })
              }
              value={formEntry.band}
            />
            <datalist id="qso-band-options">
              {["160M", "80M", "60M", "40M", "30M", "20M", "17M", "15M", "12M", "10M", "6M", "2M"].map((band) => (
                <option key={band} value={band} />
              ))}
            </datalist>
          </label>
          <label>
            Mode
            <input
              list="qso-mode-options"
              onChange={(event) =>
                setFormEntry({ ...formEntry, mode: event.target.value })
              }
              value={formEntry.mode}
            />
            <datalist id="qso-mode-options">
              {["CW", "SSB", "USB", "LSB", "FT8", "FT4", "RTTY", "FM", "AM", "PSK31"].map((mode) => (
                <option key={mode} value={mode} />
              ))}
            </datalist>
          </label>
          <label>
            Operator Callsign
            <input
              autoCapitalize="characters"
              maxLength={20}
              onChange={(event) =>
                setFormEntry({ ...formEntry, callsign: event.target.value })
              }
              required
              value={formEntry.callsign}
            />
          </label>
          <label>
            My Callsign
            <input
              autoCapitalize="characters"
              maxLength={20}
              onChange={(event) =>
                setFormEntry({ ...formEntry, myCallsign: event.target.value })
              }
              value={formEntry.myCallsign}
            />
          </label>
          <label>
            DXCC Entity
            <input
              maxLength={80}
              onChange={(event) =>
                setFormEntry({ ...formEntry, dxccEntity: event.target.value })
              }
              value={formEntry.dxccEntity}
            />
          </label>
          <label>
            Signal Report Sent
            <input
              maxLength={12}
              onChange={(event) =>
                setFormEntry({ ...formEntry, rstSent: event.target.value })
              }
              value={formEntry.rstSent}
            />
          </label>
          <label>
            Signal Report Received
            <input
              maxLength={12}
              onChange={(event) =>
                setFormEntry({ ...formEntry, rstReceived: event.target.value })
              }
              value={formEntry.rstReceived}
            />
          </label>
          <label className="qso-entry-comment">
            Notes
            <textarea
              maxLength={500}
              onChange={(event) =>
                setFormEntry({ ...formEntry, comment: event.target.value })
              }
              value={formEntry.comment}
            />
          </label>
          <details className="qso-entry-extra-fields">
            <summary>Additional details</summary>
            <div className="qso-entry-extra-grid">
              <label>
                Frequency (MHz)
                <input
                  inputMode="decimal"
                  onChange={(event) =>
                    setFormEntry({ ...formEntry, frequency: event.target.value })
                  }
                  pattern="[0-9]+([.][0-9]+)?"
                  value={formEntry.frequency}
                />
              </label>
              <label>
                Grid square
                <input
                  maxLength={12}
                  onChange={(event) =>
                    setFormEntry({ ...formEntry, grid: event.target.value })
                  }
                  value={formEntry.grid}
                />
              </label>
              <label>
                Country
                <input
                  maxLength={80}
                  onChange={(event) =>
                    setFormEntry({ ...formEntry, country: event.target.value })
                  }
                  value={formEntry.country}
                />
              </label>
              <label>
                Name
                <input
                  maxLength={100}
                  onChange={(event) =>
                    setFormEntry({ ...formEntry, name: event.target.value })
                  }
                  value={formEntry.name}
                />
              </label>
            </div>
          </details>
          <div className="qso-entry-actions">
            <button
              className="qso-log-primary-button qso-entry-submit"
              disabled={pending || importing}
              type="submit"
            >
              {editingId ? "Update Log" : "Add QSO Log"}
            </button>
          </div>
        </form>
      </section>

      <section
        className="qso-log-list-panel"
        aria-label="QSO log records"
        hidden={isFormOpen}
      >
        <div className="qso-log-filters">
          <input
            aria-label="Search QSO logs"
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search QSO logs"
            type="search"
            value={search}
          />
          <input
            aria-label="Filter by date"
            onChange={(event) => {
              setDateFilter(event.target.value);
              setCurrentPage(1);
            }}
            type="date"
            value={dateFilter}
          />
          <select
            aria-label="Filter by mode"
            onChange={(event) => {
              setModeFilter(event.target.value);
              setCurrentPage(1);
            }}
            value={modeFilter}
          >
            <option value="">Select Mode</option>
            {filterModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode === "OTHER" ? "Other" : mode}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by band"
            onChange={(event) => {
              setBandFilter(event.target.value);
              setCurrentPage(1);
            }}
            value={bandFilter}
          >
            <option value="">Select Band</option>
            {filterBands.map((band) => (
              <option key={band} value={band}>
                {band === "OTHER" ? "Other" : band.toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        <div className="qso-log-cards">
          {visibleRecords.map((record) => (
            <article className="qso-log-card" key={record.id}>
              <div className="qso-log-card-content">
                <p className="qso-log-card-title">
                  {record.callsign} - {record.myCallsign || "—"}
                </p>
                <p className="qso-log-card-entity">
                  {record.dxccEntity || record.country || "—"}
                </p>
                <p className="qso-log-card-details">
                  Date: {record.date} Time: {record.time || "—"}
                </p>
                <p className="qso-log-card-details">
                  Band: <span>{record.band.toLowerCase() || "—"}</span>
                  {" "}Mode: {record.mode || "—"}
                </p>
              </div>
              <div className="qso-log-card-actions">
                <button
                  aria-label={`Edit QSO with ${record.callsign}`}
                  disabled={pending || importing}
                  onClick={() => editEntry(record)}
                  type="button"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M12 20h9" />
                    <path d="m16.5 3.5 4 4L8 20l-5 1 1-5z" />
                  </svg>
                </button>
                <button
                  aria-label={`Delete QSO with ${record.callsign}`}
                  className="qso-log-card-delete"
                  disabled={pending || importing}
                  onClick={() => deleteEntry(record)}
                  type="button"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="m19 6-1 14H6L5 6" />
                    <path d="M10 11v5M14 11v5" />
                  </svg>
                </button>
              </div>
            </article>
          ))}
          {visibleRecords.length === 0 && (
            <p className="qso-log-empty">
              {records.length === 0
                ? "No contacts in the logbook yet. Add a QSO or import an ADIF file."
                : "No contacts match these filters."}
            </p>
          )}
        </div>

        {totalPages > 1 && (
          <footer className="qso-log-pagination">
            <span>
              {(currentPage - 1) * pageSize + 1}–{Math.min(
                currentPage * pageSize,
                filteredRecords.length,
              )} of {filteredRecords.length.toLocaleString()} contacts
            </span>
            <div>
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                type="button"
              >
                Previous
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          </footer>
        )}
      </section>
    </section>
  );
}
