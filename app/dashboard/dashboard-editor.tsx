"use client";

import { useActionState, useState } from "react";
import Image from "next/image";

type ActionState = {
  error?: string;
  message?: string;
};

type EditorProps = {
  title: string;
  name: "home" | "profile" | "news" | "activations" | "qsl";
  value: unknown;
  newsImages: string[];
  activationImages: string[];
  uploadImageAction?: (
    formData: FormData,
  ) => Promise<{ error?: string; path?: string }>;
  action: (
    state: ActionState | undefined,
    formData: FormData,
  ) => Promise<ActionState | undefined>;
};

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

function cloneValue(value: unknown): JsonValue {
  return JSON.parse(JSON.stringify(value)) as JsonValue;
}

function isObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function humanizeKey(key: string) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/^./, (character) => character.toUpperCase());
}

function isImageField(key: string) {
  return /^(image|src|photo)$/i.test(key);
}

function DashboardImage({
  value,
  label,
  onChange,
  imageOptions,
  imageOptionLabel,
  uploadImageAction,
}: {
  value: string;
  label: string;
  onChange: (value: string) => void;
  imageOptions: string[];
  imageOptionLabel: string;
  uploadImageAction?: (
    formData: FormData,
  ) => Promise<{ error?: string; path?: string }>;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  return (
    <div className="dashboard-image-field">
      <span className="dashboard-image-label">{humanizeKey(label)}</span>
      <div className="dashboard-image-preview">
        {value ? (
          <Image
            alt={humanizeKey(label)}
            fill
            sizes="(max-width: 640px) 100vw, 560px"
            src={value}
            unoptimized
          />
        ) : (
          <span>No image selected</span>
        )}
      </div>
      <div className="dashboard-image-controls">
        <label className="dashboard-image-control">
          <span>Choose an existing image</span>
          <select
            aria-label={`Choose ${humanizeKey(label)} from existing ${imageOptionLabel}`}
            onChange={(event) => onChange(event.target.value)}
            value={imageOptions.includes(value) ? value : ""}
          >
            <option value="">Select an image</option>
            {imageOptions.map((image) => (
              <option key={image} value={image}>{image}</option>
            ))}
          </select>
        </label>
        <label className="dashboard-image-control dashboard-image-url">
          <span>Or enter an image URL</span>
          <input
            aria-label={`Change ${humanizeKey(label)} image URL`}
            onChange={(event) => onChange(event.target.value)}
            placeholder="/images/news/example.webp or https://..."
            type="text"
            value={value}
          />
        </label>
        {uploadImageAction && (
          <label className="dashboard-image-control dashboard-image-upload">
            <span>Upload and replace</span>
            <input
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={uploading}
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setUploading(true);
                setUploadError("");
                const formData = new FormData();
                formData.set("file", file);
                const result = await uploadImageAction(formData);
                if (result.error) {
                  setUploadError(result.error);
                } else if (result.path) {
                  onChange(result.path);
                }
                setUploading(false);
                event.target.value = "";
              }}
              type="file"
            />
          </label>
        )}
        {value && (
          <button
            className="dashboard-remove-image"
            onClick={() => onChange("")}
            type="button"
          >
            Clear image
          </button>
        )}
      </div>
      {uploading && <p className="dashboard-image-status">Uploading image...</p>}
      {uploadError && <p className="auth-feedback auth-feedback--error">{uploadError}</p>}
    </div>
  );
}

function JsonFields({
  value,
  onChange,
  path = "Content",
  newsImages,
  activationImages,
  sectionName,
  uploadImageAction,
}: {
  value: JsonValue;
  onChange: (value: JsonValue) => void;
  path?: string;
  newsImages: string[];
  activationImages: string[];
  sectionName: EditorProps["name"];
  uploadImageAction?: EditorProps["uploadImageAction"];
}) {
  if (Array.isArray(value)) {
    return (
      <fieldset className="dashboard-group">
        <legend>{humanizeKey(path)}</legend>
        <div className="dashboard-array">
          {value.map((item, index) => (
            <div className="dashboard-array-item" key={`${path}-${index}`}>
              <JsonFields
                path={`${path} ${index + 1}`}
                value={item}
                newsImages={newsImages}
                activationImages={activationImages}
                sectionName={sectionName}
                uploadImageAction={uploadImageAction}
                onChange={(nextItem) => {
                  const next = [...value];
                  next[index] = nextItem;
                  onChange(next);
                }}
              />
            </div>
          ))}
          <button
            className="dashboard-add-button"
            onClick={() => onChange([...value, typeof value[0] === "string" ? "" : cloneValue(value[0] ?? {})])}
            type="button"
          >
            Add {humanizeKey(path)}
          </button>
        </div>
      </fieldset>
    );
  }

  if (isObject(value)) {
    return (
      <fieldset className="dashboard-group">
        {path !== "Content" && <legend>{humanizeKey(path)}</legend>}
        <div className="dashboard-fields">
          {Object.entries(value).map(([key, item]) => (
            <div className="dashboard-nested-field" key={`${path}-${key}`}>
              {isObject(item) || Array.isArray(item) ? (
                <JsonFields
                  path={key}
                  value={item}
                  newsImages={newsImages}
                  activationImages={activationImages}
                  sectionName={sectionName}
                  uploadImageAction={uploadImageAction}
                  onChange={(nextItem) => onChange({ ...value, [key]: nextItem })}
                />
              ) : (typeof item === "string" || item === null) && isImageField(key) ? (
                <DashboardImage
                  label={key}
                  value={item ?? ""}
                  imageOptions={sectionName === "activations" ? activationImages : newsImages}
                  imageOptionLabel={sectionName === "activations" ? "activation images" : "news images"}
                  uploadImageAction={uploadImageAction}
                  onChange={(nextValue) => onChange({ ...value, [key]: nextValue })}
                />
              ) : (
                <label className="dashboard-field">
                  <span>{humanizeKey(key)}</span>
                  {typeof item === "boolean" ? (
                    <input
                      checked={item}
                      onChange={(event) => onChange({ ...value, [key]: event.target.checked })}
                      type="checkbox"
                    />
                  ) : typeof item === "number" ? (
                    <input
                      onChange={(event) =>
                        onChange({ ...value, [key]: event.target.valueAsNumber })
                      }
                      type="number"
                      value={item}
                    />
                  ) : typeof item === "string" && item.length > 120 ? (
                    <textarea
                      onChange={(event) => onChange({ ...value, [key]: event.target.value })}
                      rows={5}
                      value={item}
                    />
                  ) : (
                    <input
                      onChange={(event) => onChange({ ...value, [key]: event.target.value })}
                      type="text"
                      value={item ?? ""}
                    />
                  )}
                </label>
              )}
            </div>
          ))}
        </div>
      </fieldset>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="dashboard-field">
        <span>{humanizeKey(path)}</span>
        <input checked={value} onChange={(event) => onChange(event.target.checked)} type="checkbox" />
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="dashboard-field">
        <span>{humanizeKey(path)}</span>
        <input onChange={(event) => onChange(event.target.valueAsNumber)} type="number" value={value} />
      </label>
    );
  }

  return (
    <label className="dashboard-field">
      <span>{humanizeKey(path)}</span>
      {typeof value === "string" && value.length > 120 ? (
        <textarea onChange={(event) => onChange(event.target.value)} rows={5} value={value} />
      ) : (
        <input
          onChange={(event) => onChange(event.target.value)}
          type="text"
          value={value ?? ""}
        />
      )}
    </label>
  );
}

function Feedback({ state }: { state: ActionState | undefined }) {
  if (state?.error) {
    return <p className="auth-feedback auth-feedback--error" role="alert">{state.error}</p>;
  }
  if (state?.message) {
    return <p className="auth-feedback auth-feedback--success" role="status">{state.message}</p>;
  }
  return null;
}

export default function DashboardEditor({
  title,
  name,
  value,
  newsImages,
  activationImages,
  uploadImageAction,
  action,
}: EditorProps) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [draft, setDraft] = useState(() => cloneValue(value));
  const [newFieldName, setNewFieldName] = useState("");

  return (
    <section className="dashboard-editor" aria-labelledby={`dashboard-${name}`}>
      <div className="dashboard-editor-heading">
        <div>
          <p className="eyebrow">Website section</p>
          <h2 id={`dashboard-${name}`}>{title}</h2>
        </div>
      </div>
      <form action={formAction} className="dashboard-editor-form">
        <JsonFields
          value={draft}
          onChange={setDraft}
          newsImages={newsImages}
          activationImages={activationImages}
          sectionName={name}
          uploadImageAction={uploadImageAction}
        />
        <div className="dashboard-add-field">
          <input
            aria-label={`New ${title} field name`}
            onChange={(event) => setNewFieldName(event.target.value)}
            placeholder="New field name"
            value={newFieldName}
          />
          <button
            className="dashboard-add-button"
            disabled={!newFieldName.trim()}
            onClick={() => {
              if (isObject(draft)) {
                const next = { ...draft };
                next[newFieldName.trim()] = "";
                setDraft(next);
                setNewFieldName("");
              }
            }}
            type="button"
          >
            Add field
          </button>
        </div>
        <input name={`${name}Json`} type="hidden" value={JSON.stringify(draft)} />
        <Feedback state={state} />
        <button className="dashboard-save" disabled={pending} type="submit">
          {pending ? "Saving…" : `Save ${title}`}
        </button>
      </form>
    </section>
  );
}
