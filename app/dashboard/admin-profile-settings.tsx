"use client";

import Image from "next/image";
import { useActionState, useState } from "react";

type ActionState = {
  error?: string;
  message?: string;
};

type SaveAction = (
  state: ActionState | undefined,
  formData: FormData,
) => Promise<ActionState | undefined>;

type UploadAction = (
  formData: FormData,
) => Promise<{ error?: string; path?: string }>;

export default function AdminProfileSettings({
  email,
  name,
  avatar,
  saveAction,
  uploadImageAction,
}: {
  email: string;
  name: string;
  avatar: string;
  saveAction: SaveAction;
  uploadImageAction: UploadAction;
}) {
  const [state, formAction, pending] = useActionState(saveAction, undefined);
  const [profileEmail, setProfileEmail] = useState(email);
  const [profileName, setProfileName] = useState(name);
  const [profileImage, setProfileImage] = useState(avatar);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function uploadImage(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError("");
    try {
      const formData = new FormData();
      formData.set("file", file);
      const result = await uploadImageAction(formData);
      if (result.error) {
        setUploadError(result.error);
      } else if (result.path) {
        setProfileImage(result.path);
      } else {
        setUploadError("The upload completed without returning an image path.");
      }
    } catch (error) {
      console.error("Dashboard profile image upload failed.", error);
      setUploadError("The profile image could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <section
      aria-labelledby="admin-profile-settings-heading"
      className="admin-profile-settings"
    >
      <header className="admin-profile-settings-heading">
        <div>
          <p className="dashboard-eyebrow">Account settings</p>
          <h2 id="admin-profile-settings-heading">Edit Profile</h2>
        </div>
      </header>

      <form action={formAction} className="admin-profile-form">
        <div className="admin-profile-photo">
          <div className="admin-profile-photo-preview">
            {profileImage ? (
              <Image
                alt={`${profileName}'s profile`}
                fill
                sizes="140px"
                src={profileImage}
                unoptimized
              />
            ) : (
              <span aria-hidden="true">
                {profileName
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase())
                  .join("") || "FF"}
              </span>
            )}
          </div>
          <label className="admin-profile-upload">
            <span>{uploading ? "Uploading…" : "Change profile picture"}</span>
            <input
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={uploading}
              onChange={(event) => void uploadImage(event.currentTarget)}
              type="file"
            />
          </label>
          {uploadError && (
            <p className="admin-profile-feedback admin-profile-feedback--error" role="alert">
              {uploadError}
            </p>
          )}
        </div>

        <div className="admin-profile-fields">
          <input name="avatar" type="hidden" value={profileImage} />
          <label className="admin-profile-field">
            Email
            <input
              autoComplete="email"
              name="email"
              onChange={(event) => setProfileEmail(event.target.value)}
              required
              type="email"
              value={profileEmail}
            />
          </label>
          <label className="admin-profile-field">
            Name
            <input
              autoComplete="name"
              maxLength={80}
              name="name"
              onChange={(event) => setProfileName(event.target.value)}
              required
              value={profileName}
            />
          </label>
          <label className="admin-profile-field">
            Current Password
            <input
              autoComplete="current-password"
              name="currentPassword"
              required
              type="password"
            />
          </label>
          <label className="admin-profile-field">
            New Password
            <input
              autoComplete="new-password"
              minLength={8}
              name="newPassword"
              placeholder="Leave blank to keep your password"
              type="password"
            />
          </label>
          <label className="admin-profile-field">
            Confirm Password
            <input
              autoComplete="new-password"
              name="confirmPassword"
              type="password"
            />
          </label>

          {state?.error && (
            <p
              className="admin-profile-feedback admin-profile-feedback--error"
              role="alert"
            >
              {state.error}
            </p>
          )}
          {state?.message && (
            <p className="admin-profile-feedback" role="status">
              {state.message}
            </p>
          )}
          <button
            className="admin-profile-save"
            disabled={pending || uploading}
            type="submit"
          >
            {pending ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </section>
  );
}
