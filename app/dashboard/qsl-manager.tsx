"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";

type QslCard = {
  callsign: string;
  date: string;
  src: string;
  alt: string;
};

type ActionState = {
  error?: string;
  message?: string;
};

type QslAction = (
  state: ActionState | undefined,
  formData: FormData,
) => Promise<ActionState | undefined>;

type UploadAction = (
  formData: FormData,
) => Promise<{ error?: string; path?: string }>;

export default function QslManager({
  title,
  cards: initialCards,
  saveAction,
  uploadImageAction,
}: {
  title: string;
  cards: Record<string, QslCard>;
  saveAction: QslAction;
  uploadImageAction: UploadAction;
}) {
  const [state, formAction, pending] = useActionState(saveAction, undefined);
  const [cards, setCards] = useState(initialCards);
  const [callsign, setCallsign] = useState("");
  const [image, setImage] = useState("");
  const [editingId, setEditingId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);
  const saveFormRef = useRef<HTMLFormElement>(null);
  const submitAfterUpdate = useRef(false);

  useEffect(() => {
    if (submitAfterUpdate.current) {
      submitAfterUpdate.current = false;
      saveFormRef.current?.requestSubmit();
    }
  }, [cards]);

  function persistCards(nextCards: Record<string, QslCard>) {
    submitAfterUpdate.current = true;
    setCards(nextCards);
  }

  function resetForm() {
    setCallsign("");
    setImage("");
    setEditingId("");
    setUploadError("");
  }

  function saveCard() {
    const normalizedCallsign = callsign.trim().toUpperCase();
    if (!normalizedCallsign || !image) return;

    if (editingId) {
      const currentCard = cards[editingId];
      if (!currentCard) return;
      persistCards({
        ...cards,
        [editingId]: {
          ...currentCard,
          callsign: normalizedCallsign,
          src: image,
          alt: `${normalizedCallsign} QSL card`,
        },
      });
    } else {
      const id = `${normalizedCallsign.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
      persistCards({
        ...cards,
        [id]: {
          callsign: normalizedCallsign,
          date: new Date().toLocaleString(),
          src: image,
          alt: `${normalizedCallsign} QSL card`,
        },
      });
    }

    resetForm();
  }

  function editCard(id: string) {
    const card = cards[id];
    if (!card) return;
    setEditingId(id);
    setCallsign(card.callsign);
    setImage(card.src);
  }

  function deleteCard(id: string) {
    const card = cards[id];
    if (!card || !window.confirm(`Delete the ${card.callsign} QSL card?`)) return;
    const nextCards = { ...cards };
    delete nextCards[id];
    persistCards(nextCards);
    if (editingId === id) resetForm();
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    const formData = new FormData();
    formData.set("file", file);
    try {
      const result = await uploadImageAction(formData);
      if (result.error) {
        setUploadError(result.error);
      } else if (result.path) {
        setImage(result.path);
      } else {
        setUploadError("The image could not be uploaded.");
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="dashboard-panel qsl-dashboard-manager" aria-labelledby="dashboard-qsl-title">
      <header className="dashboard-panel-heading">
        <div>
          <p className="dashboard-eyebrow">QSL cards</p>
          <h1 id="dashboard-qsl-title">Upload QSL Card</h1>
        </div>
      </header>

      <div className="qsl-upload-form">
        <label className="qsl-callsign-field">
          Callsign
          <input
            disabled={pending}
            onChange={(event) => setCallsign(event.target.value)}
            placeholder="Enter callsign"
            value={callsign}
          />
        </label>
        <div className="qsl-image-field">
          <span>Select Image</span>
          <button
            className="qsl-select-image-button"
            disabled={pending || uploading}
            onClick={() => imageInputRef.current?.click()}
            type="button"
          >
            {uploading ? "Uploading image..." : image ? "Change Image" : "Select Image"}
          </button>
          <input
            accept="image/jpeg,image/png,image/webp,image/gif"
            aria-label="Select QSL card image"
            className="qsl-native-file-input"
            disabled={uploading}
            onChange={(event) => {
              void uploadImage(event.target.files?.[0]);
              event.target.value = "";
            }}
            ref={imageInputRef}
            type="file"
          />
          {image && (
            <div className="qsl-selected-image">
              <Image alt="Selected QSL card" fill sizes="160px" src={image} unoptimized />
            </div>
          )}
        </div>
        <button
          className="dashboard-primary-button qsl-upload-button"
          disabled={pending || uploading || !callsign.trim() || !image}
          onClick={saveCard}
          type="button"
        >
          {editingId ? "Update" : "Upload"}
        </button>
        {editingId && (
          <button className="qsl-cancel-edit" disabled={pending || uploading} onClick={resetForm} type="button">
            Cancel
          </button>
        )}
      </div>

      {uploadError && <p className="dashboard-feedback dashboard-feedback--error" role="alert">{uploadError}</p>}

      <form action={formAction} className="qsl-save-form" ref={saveFormRef}>
        <input
          name="qslJson"
          type="hidden"
          value={JSON.stringify({ title, cards })}
        />
        {state?.error && <p className="dashboard-feedback dashboard-feedback--error" role="alert">{state.error}</p>}
        {state?.message && <p className="dashboard-feedback" role="status">{state.message}</p>}
      </form>

      <div className="qsl-gallery-manager">
        <h2>QSL Cards Gallery</h2>
        <div className="qsl-dashboard-card-grid">
          {Object.entries(cards).map(([id, card]) => (
            <article className="qsl-dashboard-card" key={id}>
              <div className="qsl-dashboard-card-image">
                <Image alt={card.alt} fill sizes="(max-width: 680px) 50vw, 220px" src={card.src} unoptimized />
              </div>
              <p>{card.callsign}</p>
              <div className="qsl-dashboard-card-actions">
                <button className="qsl-edit-button" disabled={pending} onClick={() => editCard(id)} type="button">
                  Edit
                </button>
                <button className="qsl-delete-button" disabled={pending} onClick={() => deleteCard(id)} type="button">
                  Delete
                </button>
              </div>
            </article>
          ))}
          {Object.keys(cards).length === 0 && (
            <p className="qsl-empty-message">No QSL cards have been added yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}
