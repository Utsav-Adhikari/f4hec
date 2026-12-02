"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";

function normalizeListMarkup(editor: HTMLDivElement) {
  for (const paragraph of Array.from(editor.querySelectorAll("p"))) {
    if (!Array.from(paragraph.children).some((child) => child.matches("ul, ol"))) {
      continue;
    }

    const parent = paragraph.parentNode;
    if (!parent) continue;

    let inlineNodes: Node[] = [];
    const insertInlineNodes = () => {
      if (inlineNodes.length === 0) return;
      const block = editor.ownerDocument.createElement("p");
      inlineNodes.forEach((node) => block.appendChild(node));
      parent.insertBefore(block, paragraph);
      inlineNodes = [];
    };

    for (const node of Array.from(paragraph.childNodes)) {
      const isList = node.nodeType === Node.ELEMENT_NODE &&
        (node as Element).matches("ul, ol");
      if (isList) {
        insertInlineNodes();
        parent.insertBefore(node, paragraph);
      } else {
        inlineNodes.push(node);
      }
    }
    insertInlineNodes();
    paragraph.remove();
  }
}

export default function ActivationDescriptionEditor({
  value,
  onChange,
  existingVideoUrl,
}: {
  value: string;
  onChange: (value: string) => void;
  existingVideoUrl?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const [isLinkInputOpen, setIsLinkInputOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState("");
  const [isImageInputOpen, setIsImageInputOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState("");
  const [isVideoInputOpen, setIsVideoInputOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoError, setVideoError] = useState("");

  useEffect(() => {
    const editor = editorRef.current;
    if (editor && document.activeElement !== editor && editor.innerHTML !== value) {
      editor.innerHTML = value;
      selectionRef.current = null;
    }
  }, [value]);

  function saveSelection() {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection?.rangeCount) return;

    const range = selection.getRangeAt(0);
    if (range.commonAncestorContainer === editor || editor.contains(range.commonAncestorContainer)) {
      selectionRef.current = range.cloneRange();
    }
  }

  function handleToolbarMouseDown(event: MouseEvent<HTMLButtonElement>) {
    saveSelection();
    event.preventDefault();
  }

  function restoreSelection() {
    const editor = editorRef.current;
    const selection = window.getSelection();
    const range = selectionRef.current;
    if (
      editor &&
      selection &&
      range &&
      (range.commonAncestorContainer === editor || editor.contains(range.commonAncestorContainer))
    ) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
    return selection;
  }

  function runCommand(command: string, value?: string) {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    restoreSelection();
    document.execCommand(command, false, value);
    if (command === "insertOrderedList" || command === "insertUnorderedList") {
      normalizeListMarkup(editor);
    }
    onChange(editor.innerHTML);
    saveSelection();
  }

  function insertLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = linkUrl.trim();
    if (!url) {
      setLinkError("Enter a link URL.");
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url, window.location.origin);
    } catch {
      setLinkError("Enter a valid link URL.");
      return;
    }
    if (!["http:", "https:", "mailto:"].includes(parsedUrl.protocol)) {
      setLinkError("Use an HTTP, HTTPS, or email link.");
      return;
    }

    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = restoreSelection();
    if (selection?.rangeCount && !selection.isCollapsed) {
      document.execCommand("createLink", false, parsedUrl.href);
    } else {
      const range = selection?.rangeCount
        ? selection.getRangeAt(0)
        : editor.ownerDocument.createRange();
      if (!selection?.rangeCount) {
        range.selectNodeContents(editor);
        range.collapse(false);
      }
      const link = editor.ownerDocument.createElement("a");
      link.href = parsedUrl.href;
      link.textContent = url;
      range.insertNode(link);
      range.setStartAfter(link);
      range.collapse(true);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    onChange(editor.innerHTML);
    saveSelection();
    setLinkUrl("");
    setLinkError("");
    setIsLinkInputOpen(false);
  }

  function insertImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = imageUrl.trim();
    if (!url) {
      setImageError("Enter an image URL.");
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url, window.location.origin);
    } catch {
      setImageError("Enter a valid image URL.");
      return;
    }
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      setImageError("Use an HTTP or HTTPS image URL.");
      return;
    }

    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    restoreSelection();
    document.execCommand("insertImage", false, parsedUrl.href);
    onChange(editor.innerHTML);
    saveSelection();
    setImageUrl("");
    setImageError("");
    setIsImageInputOpen(false);
  }

  function normalizeYouTubeUrl(value: string) {
    const url = new URL(value);
    let videoId = "";

    if (url.hostname === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (
      url.hostname === "youtube.com" ||
      url.hostname === "www.youtube.com" ||
      url.hostname === "m.youtube.com"
    ) {
      if (url.pathname.startsWith("/embed/")) {
        videoId = url.pathname.split("/")[2] ?? "";
      } else {
        videoId = url.searchParams.get("v") ?? "";
      }
    }

    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      throw new Error("Unsupported YouTube URL.");
    }
    return `https://www.youtube.com/embed/${videoId}`;
  }

  function insertVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = videoUrl.trim();
    if (!value) {
      setVideoError("Enter a YouTube video URL.");
      return;
    }

    let embedUrl = "";
    try {
      embedUrl = normalizeYouTubeUrl(value);
    } catch {
      setVideoError("Enter a valid YouTube video or embed URL.");
      return;
    }

    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    restoreSelection();

    const wrapper = editor.ownerDocument.createElement("div");
    wrapper.className = "activation-description-video";
    const iframe = editor.ownerDocument.createElement("iframe");
    iframe.src = embedUrl;
    iframe.title = "YouTube video";
    iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("loading", "lazy");
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    wrapper.appendChild(iframe);

    const selection = window.getSelection();
    if (selection?.rangeCount) {
      const range = selection.getRangeAt(0);
      if (editor.contains(range.commonAncestorContainer)) {
        range.collapse(false);
        range.insertNode(wrapper);
        range.setStartAfter(wrapper);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        editor.appendChild(wrapper);
      }
    } else {
      editor.appendChild(wrapper);
    }

    onChange(editor.innerHTML);
    saveSelection();
    setVideoUrl("");
    setVideoError("");
    setIsVideoInputOpen(false);
  }

  return (
    <div className="activation-description-editor">
      <div aria-label="Description formatting" className="activation-description-toolbar" role="toolbar">
        <div className="activation-description-toolbar-row">
        <button
          aria-label="Heading 1"
          onClick={() => runCommand("formatBlock", "h1")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          H1
        </button>
        <button
          aria-label="Heading 2"
          onClick={() => runCommand("formatBlock", "h2")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          H2
        </button>
        <select
          aria-label="Font"
          defaultValue="Arial"
          onMouseDown={saveSelection}
          onChange={(event) => runCommand("fontName", event.target.value)}
        >
          <option value="Arial">Sans Serif</option>
          <option value="Georgia">Serif</option>
          <option value="Courier New">Monospace</option>
        </select>
        <select
          aria-label="Text style"
          defaultValue="p"
          onMouseDown={saveSelection}
          onChange={(event) => runCommand("formatBlock", event.target.value)}
        >
          <option value="p">Normal</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
          <option value="h5">Heading 5</option>
          <option value="h6">Heading 6</option>
          <option value="pre">Code</option>
        </select>
        <button
          aria-label="Bold"
          onClick={() => runCommand("bold")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <strong>B</strong>
        </button>
        <button
          aria-label="Italic"
          onClick={() => runCommand("italic")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <em>I</em>
        </button>
        <button
          aria-label="Underline"
          onClick={() => runCommand("underline")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <u>U</u>
        </button>
        <button
          aria-label="Strikethrough"
          onClick={() => runCommand("strikeThrough")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <span className="activation-description-strikethrough">S</span>
        </button>
        <button
          aria-label="Block quote"
          onClick={() => runCommand("formatBlock", "blockquote")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M10 11H5a2 2 0 0 0-2 2v4h7v-6Zm11 0h-5a2 2 0 0 0-2 2v4h7v-6ZM5 11V7h5M16 11V7h5" />
          </svg>
        </button>
        </div>
        <div className="activation-description-toolbar-row">
        <button
          aria-label="Numbered list"
          onClick={() => runCommand("insertOrderedList")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <text fill="currentColor" fontSize="6" stroke="none" x="1" y="7">1.</text>
            <text fill="currentColor" fontSize="6" stroke="none" x="1" y="13">2.</text>
            <text fill="currentColor" fontSize="6" stroke="none" x="1" y="19">3.</text>
            <path d="M9 6h12M9 12h12M9 18h12" />
          </svg>
        </button>
        <button
          aria-label="Bulleted list"
          onClick={() => runCommand("insertUnorderedList")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M9 6h12M9 12h12M9 18h12" />
            <path d="M4 6h.01M4 12h.01M4 18h.01" />
          </svg>
        </button>
        <button
          aria-label="Decrease indent"
          onClick={() => runCommand("outdent")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M10 6h11M10 12h11M10 18h11M7 9l-4 3 4 3" />
          </svg>
        </button>
        <button
          aria-label="Increase indent"
          onClick={() => runCommand("indent")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 6h11M3 12h11M3 18h11M17 9l4 3-4 3" />
          </svg>
        </button>
        <button
          aria-label="Insert link"
          onClick={() => {
            setLinkUrl("");
            setLinkError("");
            setIsLinkInputOpen(true);
          }}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M10 13a5 5 0 0 0 7.07 0l3-3A5 5 0 0 0 13 2.93l-1.72 1.72" />
            <path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.72-1.72" />
          </svg>
        </button>
        <button
          aria-label="Insert image"
          onClick={() => {
            setImageUrl("");
            setImageError("");
            setIsImageInputOpen(true);
          }}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <rect height="16" rx="1" width="18" x="3" y="4" />
            <circle cx="8" cy="9" r="1.5" />
            <path d="M3 17l5-5 4 4 3-3 6 6" />
          </svg>
        </button>
        <button
          aria-label="Insert YouTube video"
          onClick={() => {
            setVideoUrl("");
            setVideoError("");
            setIsVideoInputOpen(true);
          }}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <rect height="16" rx="3" width="20" x="2" y="4" />
            <path d="M10 9l5 3-5 3z" />
          </svg>
        </button>
        <button
          aria-label="Remove formatting"
          onClick={() => runCommand("removeFormat")}
          onMouseDown={handleToolbarMouseDown}
          type="button"
        >
          Tx
        </button>
        </div>
      </div>
      {isLinkInputOpen && (
        <form className="activation-description-link-form" onSubmit={insertLink}>
          <label htmlFor="activation-description-link-url">Link URL</label>
          <input
            autoFocus
            id="activation-description-link-url"
            onChange={(event) => {
              setLinkUrl(event.target.value);
              setLinkError("");
            }}
            aria-invalid={Boolean(linkError)}
            aria-describedby={linkError ? "activation-description-link-error" : undefined}
            placeholder="https://example.com"
            type="text"
            value={linkUrl}
          />
          <button type="submit">Insert</button>
          <button
            onClick={() => {
              setLinkUrl("");
              setLinkError("");
              setIsLinkInputOpen(false);
            }}
            type="button"
          >
            Cancel
          </button>
          {linkError && (
            <p id="activation-description-link-error" role="alert">
              {linkError}
            </p>
          )}
        </form>
      )}
      {isImageInputOpen && (
        <form className="activation-description-link-form" onSubmit={insertImage}>
          <label htmlFor="activation-description-image-url">Image URL</label>
          <input
            autoFocus
            id="activation-description-image-url"
            onChange={(event) => {
              setImageUrl(event.target.value);
              setImageError("");
            }}
            aria-invalid={Boolean(imageError)}
            aria-describedby={imageError ? "activation-description-image-error" : undefined}
            placeholder="https://example.com/image.jpg"
            type="text"
            value={imageUrl}
          />
          <button type="submit">Insert</button>
          <button
            onClick={() => {
              setImageUrl("");
              setImageError("");
              setIsImageInputOpen(false);
            }}
            type="button"
          >
            Cancel
          </button>
          {imageError && (
            <p id="activation-description-image-error" role="alert">
              {imageError}
            </p>
          )}
        </form>
      )}
      {isVideoInputOpen && (
        <form className="activation-description-link-form" onSubmit={insertVideo}>
          <label htmlFor="activation-description-video-url">YouTube URL</label>
          <input
            autoFocus
            id="activation-description-video-url"
            onChange={(event) => {
              setVideoUrl(event.target.value);
              setVideoError("");
            }}
            aria-invalid={Boolean(videoError)}
            aria-describedby={videoError ? "activation-description-video-error" : undefined}
            placeholder="https://www.youtube.com/watch?v=..."
            type="text"
            value={videoUrl}
          />
          <button type="submit">Insert</button>
          <button
            onClick={() => {
              setVideoUrl("");
              setVideoError("");
              setIsVideoInputOpen(false);
            }}
            type="button"
          >
            Cancel
          </button>
          {videoError && (
            <p id="activation-description-video-error" role="alert">
              {videoError}
            </p>
          )}
        </form>
      )}
      {existingVideoUrl && /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/embed\/|youtu\.be\/)/.test(existingVideoUrl) && (
        <div className="activation-description-video-preview">
          <iframe
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            src={existingVideoUrl}
            title="Post video preview"
          />
        </div>
      )}
      <div
        aria-label="Activation description"
        aria-multiline="true"
        className="activation-description-content"
        contentEditable
        onInput={(event) => {
          onChange(event.currentTarget.innerHTML);
          saveSelection();
        }}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        onBlur={saveSelection}
        ref={editorRef}
        role="textbox"
        suppressContentEditableWarning
      />
    </div>
  );
}
