"use client";

import { startTransition, useActionState, useState } from "react";
import ActivationDescriptionEditor from "./activation-description-editor";
import QslManager from "./qsl-manager";
import Image from "next/image";
import QsoLogManager from "./qso-log-manager";
import PostManager from "./post-manager";
import AdminProfileSettings from "./admin-profile-settings";
import type { QsoLogEntry } from "../../lib/qso-logs";

type ActionState = {
  error?: string;
  message?: string;
};

type Section = {
  title: string;
  name: "news" | "activations" | "qsl";
  value: unknown;
  action: (
    state: ActionState | undefined,
    formData: FormData,
  ) => Promise<ActionState | undefined>;
};

type ActivationRecord = {
  slug?: string;
  callsign?: string;
  image?: string;
  images?: string[];
  alt?: string;
  location?: string;
  dates?: string;
  operator?: string;
  dxcc?: string;
  contacts?: string;
  summary?: string;
  notes?: string[];
  qslNotes?: string[];
  descriptionHtml?: string;
  coordinates?: { latitude: number; longitude: number } | null;
  featured?: boolean;
};

type ActivationContent = {
  title: string;
  donors: Record<string, { callsign?: string; name?: string; date?: string }>;
  records: Record<string, ActivationRecord>;
};

type QslContent = {
  title: string;
  cards: Record<string, { callsign: string; date: string; src: string; alt: string }>;
};

const dashboardItems = [
  { name: "activations", title: "Activations", icon: "map" },
  { name: "qso", title: "QSO Logs", icon: "list" },
  { name: "qsl", title: "Add QSL", icon: "image" },
  { name: "donors", title: "Add Donor", icon: "plus" },
  { name: "posts", title: "Posts", icon: "posts" },
  { name: "settings", title: "Settings", icon: "settings" },
] as const;

type DashboardItemName = (typeof dashboardItems)[number]["name"];

function parseDateField(value: string) {
  const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(.*)$/);
  if (match) {
    return {
      date: `${match[3]}-${match[1].padStart(2, "0")}-${match[2].padStart(2, "0")}`,
      suffix: match[4],
    };
  }

  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})(.*)$/);
  if (isoMatch) {
    return {
      date: `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`,
      suffix: isoMatch[4],
    };
  }

  return { date: "", suffix: value ? ` ${value}` : "" };
}

function formatDateField(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${Number(match[2])}/${Number(match[3])}/${match[1]}` : value;
}

function dashboardIcon(icon: (typeof dashboardItems)[number]["icon"]) {
  const paths: Record<typeof icon, string> = {
    map: "M3 6.5 8 4l8 3 5-2.5v13L16 20l-8-3-5 2.5z M8 4v13 M16 7v13",
    list: "M9 5h12M9 12h12M9 19h12M4 5h.01M4 12h.01M4 19h.01",
    image: "M4 4h16v16H4z M7 15l3-3 3 3 2-2 3 3 M9 9h.01",
    plus: "M12 5v14M5 12h14",
    posts: "M4 5h16v14H4z M8 9h8M8 13h8M8 17h5",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.6 2.8-.2-.1a1.7 1.7 0 0 0-1.9.3l-.1.1h-3.2l-.1-.2a1.7 1.7 0 0 0-1.6-1l-.2.1-2.8-1.6.1-.2a1.7 1.7 0 0 0-.3-1.9l-.1-.1v-3.2l.2-.1a1.7 1.7 0 0 0 1-1.6l-.1-.2 1.6-2.8.2.1a1.7 1.7 0 0 0 1.9-.3l.1-.1h3.2l.1.2a1.7 1.7 0 0 0 1.6 1l.2-.1 2.8 1.6-.1.2a1.7 1.7 0 0 0 .3 1.9l.1.1v3.2z",
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[icon]} />
    </svg>
  );
}

function activationContent(value: unknown): ActivationContent {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const content = value as Partial<ActivationContent>;
    return {
      title: content.title ?? "DX Activations",
      donors: content.donors ?? {},
      records: content.records ?? {},
    };
  }
  return { title: "DX Activations", donors: {}, records: {} };
}

function qslContent(value: unknown): QslContent {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const content = value as Partial<QslContent>;
    return {
      title: typeof content.title === "string" ? content.title : "QSL Card Gallery",
      cards:
        content.cards && typeof content.cards === "object" && !Array.isArray(content.cards)
          ? content.cards
          : {},
    };
  }
  return { title: "QSL Card Gallery", cards: {} };
}

function ActivationManager({
  value,
  action,
  uploadAction,
}: {
  value: unknown;
  action: Section["action"];
  uploadAction: (
    formData: FormData,
  ) => Promise<{ error?: string; path?: string }>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const activationValue =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as {
          title: string;
          donors: Record<string, unknown>;
          records: Record<string, ActivationRecord>;
        })
      : { title: "DX Activations", donors: {}, records: {} };
  const [records, setRecords] = useState(activationValue.records);
  const [adding, setAdding] = useState(false);
  const [editingSlug, setEditingSlug] = useState("");
  const [callsign, setCallsign] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dateNote, setDateNote] = useState("");
  const [operatorCallsign, setOperatorCallsign] = useState("");
  const [dxccEntity, setDxccEntity] = useState("");
  const [contactCount, setContactCount] = useState("");
  const [description, setDescription] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  function persistRecords(nextRecords: Record<string, ActivationRecord>) {
    const formData = new FormData();
    formData.set(
      "activationsJson",
      JSON.stringify({
        ...activationValue,
        records: nextRecords,
      }),
    );
    startTransition(() => formAction(formData));
  }

  function resetForm() {
    setCallsign("");
    setImages([]);
    setLocation("");
    setStartDate("");
    setEndDate("");
    setDateNote("");
    setOperatorCallsign("");
    setDxccEntity("");
    setContactCount("");
    setDescription("");
    setUploadError("");
  }

  function editRecord(recordSlug: string) {
    const record = records[recordSlug];
    if (!record) return;
    setEditingSlug(recordSlug);
    setAdding(true);
    setCallsign(record.callsign ?? "");
    setImages(
      record.images?.length
        ? record.images
        : record.image
          ? [record.image]
          : [],
    );
    setLocation(record.location ?? "");
    setOperatorCallsign(record.operator ?? "");
    setDxccEntity(record.dxcc ?? "");
    setContactCount((record.contacts ?? "").replace(/,/g, ""));
    setDescription(record.descriptionHtml ?? record.summary ?? "");
    setUploadError("");
    const dates = (record.dates ?? "").split(" - ");
    const start = parseDateField(dates[0] ?? "");
    const end = parseDateField(dates[1] ?? "");
    setStartDate(start.date);
    setEndDate(end.date);
    setDateNote(end.suffix);
  }

  function saveRecord() {
    const recordSlug =
      editingSlug ||
      callsign.toLowerCase().replace(/[^a-z0-9]+/g, "") ||
      `activation-${Date.now()}`;
    const nextRecord: ActivationRecord = {
      slug: recordSlug,
      callsign: callsign.trim(),
      images,
      image: images[0] ?? "",
      alt: records[recordSlug]?.alt ?? callsign.trim(),
      location: location.trim(),
      dates:
        startDate || endDate
          ? [
              formatDateField(startDate),
              formatDateField(endDate),
            ]
              .filter(Boolean)
              .join(" - ") + (endDate ? dateNote : "")
          : "",
      operator: operatorCallsign.trim(),
      dxcc: dxccEntity.trim(),
      contacts: contactCount.trim()
        ? Number(contactCount).toLocaleString("en-US")
        : "",
      summary: records[recordSlug]?.summary ?? callsign.trim(),
      descriptionHtml: description.trim(),
    };
    const nextRecords = {
      ...records,
      [recordSlug]: {
        ...(records[recordSlug] ?? {}),
        ...nextRecord,
      },
    };
    setRecords(nextRecords);
    setEditingSlug(recordSlug);
    persistRecords(nextRecords);
  }

  return (
    <section className="dashboard-editor activation-dashboard-manager">
      <div className="activation-dashboard-heading">
        <div>
          {!adding && <p className="eyebrow">DX Activations</p>}
          <h2>
            {adding
              ? editingSlug
                ? "Edit Activation"
                : "Add Activation"
              : "Manage DX Activations"}
          </h2>
        </div>
        {!adding && (
          <button
            className="dashboard-save activation-add-button"
            onClick={() => {
              resetForm();
              setEditingSlug("");
              setAdding(true);
            }}
            type="button"
          >
            + Add Activation
          </button>
        )}
      </div>

      {adding ? (
        <div className="activation-dashboard-form">
          <div className="activation-dashboard-form-grid">
            <div className="activation-dashboard-main-fields">
              <label className="dashboard-field">
                <span>Title *</span>
                <input
                  onChange={(event) => setCallsign(event.target.value)}
                  placeholder="Enter activation title"
                  value={callsign}
                />
              </label>
              <div className="activation-dashboard-description-field">
                <span>Description *</span>
                <ActivationDescriptionEditor
                  onChange={setDescription}
                  value={description}
                />
              </div>
            </div>

            <div className="activation-dashboard-side-fields">
              <label className="dashboard-image-control dashboard-image-upload">
                <span>Upload New Images</span>
                <input
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={uploading}
                  multiple
                  onChange={async (event) => {
                    const files = Array.from(event.currentTarget.files ?? []);
                    event.currentTarget.value = "";
                    if (files.length === 0) return;
                    setUploadError("");
                    setUploading(true);
                    try {
                      for (const file of files) {
                        const formData = new FormData();
                        formData.set("file", file);
                        const result = await uploadAction(formData);
                        if (result.error) {
                          setUploadError(result.error);
                        } else if (result.path) {
                          const uploadedPath = result.path;
                          setImages((current) => [...current, uploadedPath]);
                        }
                      }
                    } finally {
                      setUploading(false);
                    }
                  }}
                  type="file"
                />
              </label>
              {images.length > 0 && (
                <div className="activation-dashboard-image-list">
                  <p>{images.length} image(s) selected</p>
                  <div className="activation-dashboard-image-previews">
                    {images.map((src, index) => (
                      <div className="activation-dashboard-image-preview" key={`${src}-${index}`}>
                        <Image
                          alt={`Selected activation image ${index + 1}`}
                          fill
                          sizes="80px"
                          src={src}
                          unoptimized
                        />
                        <button
                          aria-label={`Remove image ${index + 1}`}
                          onClick={() =>
                            setImages((current) =>
                              current.filter((_, imageIndex) => imageIndex !== index),
                            )
                          }
                          type="button"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {uploadError && (
                <p className="auth-feedback auth-feedback--error">{uploadError}</p>
              )}
              <label className="dashboard-field">
                <span>Start Date</span>
                <input
                  onChange={(event) => setStartDate(event.target.value)}
                  type="date"
                  value={startDate}
                />
              </label>
              <label className="dashboard-field">
                <span>End Date</span>
                <input
                  onChange={(event) => setEndDate(event.target.value)}
                  type="date"
                  value={endDate}
                />
              </label>
              <label className="dashboard-field">
                <span>Operator Call Sign</span>
                <input
                  onChange={(event) => setOperatorCallsign(event.target.value)}
                  placeholder="Enter operator call sign"
                  value={operatorCallsign}
                />
              </label>
              <label className="dashboard-field">
                <span>DXCC Entity</span>
                <input
                  onChange={(event) => setDxccEntity(event.target.value)}
                  placeholder="Enter DXCC entity"
                  value={dxccEntity}
                />
              </label>
              <label className="dashboard-field">
                <span>Contact Count</span>
                <input
                  onChange={(event) => setContactCount(event.target.value)}
                  min="0"
                  placeholder="Enter contact count"
                  type="number"
                  value={contactCount}
                />
              </label>
              <div className="activation-dashboard-actions">
                <button
                  className="dashboard-save"
                  disabled={
                    pending ||
                    !callsign.trim() ||
                    !location.trim() ||
                    !description.replace(/<[^>]*>/g, "").trim()
                  }
                  onClick={saveRecord}
                  type="button"
                >
                  {pending
                    ? "Updating..."
                    : editingSlug
                      ? "Update Activation"
                      : "Add Activation"}
                </button>
                <button
                  className="dashboard-remove-image"
                  disabled={uploading}
                  onClick={() => {
                    setAdding(false);
                    setEditingSlug("");
                    resetForm();
                  }}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>

          <label className="dashboard-field activation-dashboard-address">
            <span>Address *</span>
            <input
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Enter address"
              value={location}
            />
          </label>
        </div>
      ) : (
        <div className="activation-dashboard-grid">
          {Object.entries(records).map(([recordSlug, record]) => (
            <article className="activation-dashboard-card" key={recordSlug}>
              <h3>{record.callsign ?? recordSlug}</h3>
              <div className="activation-dashboard-card-image">
                {record.image ? (
                <Image
                  alt={record.alt ?? record.callsign ?? "DX activation"}
                  fill
                  sizes="(max-width: 680px) 50vw, 172px"
                  src={record.image}
                  unoptimized
                />
                ) : (
                  <span>No image</span>
                )}
              </div>
              <p>{record.dates || record.location || "No date set"}</p>
              <div className="activation-dashboard-card-actions">
                <button
                  aria-label={`Edit ${record.callsign ?? recordSlug}`}
                  className="activation-card-edit"
                  onClick={() => editRecord(recordSlug)}
                  type="button"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" />
                  </svg>
                </button>
                <button
                  aria-label={`Delete ${record.callsign ?? recordSlug}`}
                  className="activation-card-delete"
                  onClick={() => {
                    if (window.confirm(`Delete ${record.callsign ?? recordSlug}?`)) {
                      const next = { ...records };
                      delete next[recordSlug];
                      setRecords(next);
                      persistRecords(next);
                    }
                  }}
                  type="button"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                  </svg>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {state?.error && (
        <p className="auth-feedback auth-feedback--error" role="alert">
          {state.error}
        </p>
      )}
      {state?.message && (
        <p className="auth-feedback auth-feedback--success" role="status">
          {state.message}
        </p>
      )}
    </section>
  );
}

function DonorManager({
  value,
  action,
}: {
  value: unknown;
  action: Section["action"];
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const source = activationContent(value);
  const [donors, setDonors] = useState(source.donors);
  const [callsign, setCallsign] = useState("");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");

  function addDonor() {
    const key = callsign.trim().toUpperCase();
    if (!key || !name.trim()) return;
    setDonors((current) => ({
      ...current,
      [key]: { callsign: key, name: name.trim(), date: date.trim() },
    }));
    setCallsign("");
    setName("");
    setDate("");
  }

  return (
    <section className="dashboard-panel" aria-labelledby="dashboard-donors">
      <div className="dashboard-panel-heading">
        <div>
          <p className="dashboard-eyebrow">Supporters</p>
          <h1 id="dashboard-donors">Add Donor</h1>
        </div>
      </div>
      <div className="donor-form">
        <label>
          Callsign
          <input onChange={(event) => setCallsign(event.target.value)} value={callsign} />
        </label>
        <label>
          Name
          <input onChange={(event) => setName(event.target.value)} value={name} />
        </label>
        <label>
          Date
          <input onChange={(event) => setDate(event.target.value)} value={date} />
        </label>
        <button className="dashboard-primary-button" disabled={!callsign.trim() || !name.trim()} onClick={addDonor} type="button">
          + Add Donor
        </button>
      </div>
      <div className="donor-list">
        {Object.entries(donors).map(([key, donor]) => (
          <div className="donor-row" key={key}>
            <div>
              <strong>{donor.callsign ?? key}</strong>
              <span>{donor.name}</span>
              {donor.date && <small>{donor.date}</small>}
            </div>
            <button
              aria-label={`Remove ${donor.callsign ?? key}`}
              className="activation-card-delete"
              onClick={() => {
                setDonors((current) => {
                  const next = { ...current };
                  delete next[key];
                  return next;
                });
              }}
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      <form action={formAction}>
        <input
          name="activationsJson"
          type="hidden"
          value={JSON.stringify({ ...source, donors })}
        />
        {state?.error && <p className="dashboard-feedback dashboard-feedback--error" role="alert">{state.error}</p>}
        {state?.message && <p className="dashboard-feedback" role="status">{state.message}</p>}
        <button className="dashboard-primary-button" disabled={pending} type="submit">
          {pending ? "Saving..." : "Save Donors"}
        </button>
      </form>
    </section>
  );
}

export default function DashboardShell({
  sections,
  userEmail,
  userName,
  userAvatar,
  saveAdminProfileAction,
  uploadAdminProfileImageAction,
  initialActiveName = "activations",
  qsoLogs,
  saveQsoLogsAction,
  newsImages,
  uploadNewsImageAction,
  uploadActivationImageAction,
  uploadQslImageAction,
}: {
  sections: Section[];
  userEmail: string;
  userName: string;
  userAvatar: string;
  saveAdminProfileAction: Section["action"];
  uploadAdminProfileImageAction: (
    formData: FormData,
  ) => Promise<{ error?: string; path?: string }>;
  initialActiveName?: DashboardItemName;
  qsoLogs: QsoLogEntry[];
  saveQsoLogsAction: (
    state: ActionState | undefined,
    formData: FormData,
  ) => Promise<ActionState | undefined>;
  newsImages: string[];
  uploadNewsImageAction: (
    formData: FormData,
  ) => Promise<{ error?: string; path?: string }>;
  uploadActivationImageAction: (
    formData: FormData,
  ) => Promise<{ error?: string; path?: string }>;
  uploadQslImageAction: (
    formData: FormData,
  ) => Promise<{ error?: string; path?: string }>;
}) {
  const [activeName, setActiveName] = useState<DashboardItemName>(initialActiveName);
  const activations = sections.find((section) => section.name === "activations");
  const qsl = sections.find((section) => section.name === "qsl");
  const news = sections.find((section) => section.name === "news");
  return (
    <div className="dashboard-workspace">
      <aside className="dashboard-sidebar">
        <div className="dashboard-user-card">
          {userAvatar ? (
            <div className="dashboard-user-avatar dashboard-user-avatar--photo">
              <Image
                alt=""
                fill
                sizes="48px"
                src={userAvatar}
                unoptimized
              />
            </div>
          ) : (
            <div aria-hidden="true" className="dashboard-user-avatar">
              {userName
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join("") || "FF"}
            </div>
          )}
          <p className="dashboard-user-name">{userName}</p>
          <span className="dashboard-user-email">{userEmail}</span>
        </div>
        <nav aria-label="Dashboard sections" className="dashboard-sidebar-nav">
          {dashboardItems.map((item) => (
            <button
              aria-current={activeName === item.name ? "page" : undefined}
              className={`dashboard-sidebar-button${activeName === item.name ? " dashboard-sidebar-button--active" : ""}`}
              key={item.name}
              onClick={() => setActiveName(item.name)}
              type="button"
            >
              {dashboardIcon(item.icon)}
              <span>{item.title}</span>
            </button>
          ))}
        </nav>
      </aside>
      <section className="dashboard-content" key={activeName}>
        {activeName === "activations" && activations ? (
          <ActivationManager
            action={activations.action}
            uploadAction={uploadActivationImageAction}
            value={activations.value}
          />
        ) : null}
        {activeName === "qso" ? (
          <QsoLogManager
            initialRecords={qsoLogs}
            saveAction={saveQsoLogsAction}
          />
        ) : null}
        {activeName === "qsl" && qsl ? (
          <QslManager
            cards={qslContent(qsl.value).cards}
            saveAction={qsl.action}
            title={qslContent(qsl.value).title}
            uploadImageAction={uploadQslImageAction}
          />
        ) : null}
        {activeName === "donors" && activations ? (
          <DonorManager action={activations.action} value={activations.value} />
        ) : null}
        {activeName === "posts" && news ? (
          <PostManager
            action={news.action}
            newsImages={newsImages}
            uploadImageAction={uploadNewsImageAction}
            value={news.value}
          />
        ) : null}
        {activeName === "settings" ? (
          <section className="dashboard-settings">
            <header className="dashboard-panel-heading">
              <div>
                <p className="dashboard-eyebrow">Account &amp; site configuration</p>
                <h1>Settings</h1>
              </div>
            </header>
            <AdminProfileSettings
              avatar={userAvatar}
              email={userEmail}
              key={`${userEmail}:${userName}:${userAvatar}`}
              name={userName}
              saveAction={saveAdminProfileAction}
              uploadImageAction={uploadAdminProfileImageAction}
            />
          </section>
        ) : null}
      </section>
    </div>
  );
}
