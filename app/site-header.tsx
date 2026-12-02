"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMessage, setSearchMessage] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim().toLocaleLowerCase();

    if (!query) {
      setSearchMessage("Enter a search term.");
      return;
    }

    const matchingSection = Array.from(
      document.querySelectorAll<HTMLElement>("main > section"),
    ).find((section) => section.textContent?.toLocaleLowerCase().includes(query));

    if (!matchingSection) {
      setSearchMessage("No matching section found.");
      return;
    }

    matchingSection.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
    setMenuOpen(false);
    setSearchOpen(false);
    setSearchQuery("");
    setSearchMessage("");
  }

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="F4HEC home">
        <span className="brand-copy">
          <strong>F4HEC</strong>
          <span>FREDERIC</span>
        </span>
      </Link>

      <nav className="main-nav" aria-label="Main navigation">
        <button
          aria-controls="site-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          className="nav-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
        <div
          className={`nav-panel${menuOpen ? " nav-panel--open" : ""}`}
          id="site-navigation"
        >
          <ul>
            <li><Link href="/" onClick={() => setMenuOpen(false)}>Home</Link></li>
            <li><Link href="/profile" onClick={() => setMenuOpen(false)}>Profile</Link></li>
            <li><Link href="/activations" onClick={() => setMenuOpen(false)}>DX Activations</Link></li>
            <li><Link href="/news" onClick={() => setMenuOpen(false)}>News</Link></li>
            <li><Link href="/qsl-gallery" onClick={() => setMenuOpen(false)}>QSL</Link></li>
          </ul>
          <Link
            className="login-link"
            href="/login"
            onClick={() => setMenuOpen(false)}
          >
            Login
          </Link>
        </div>
        <div className="nav-search">
          <button
            aria-controls="site-search"
            aria-expanded={searchOpen}
            aria-label={searchOpen ? "Close search" : "Open search"}
            className="search-toggle"
            onClick={() => {
              setSearchOpen(!searchOpen);
              setSearchMessage("");
            }}
            type="button"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </button>
          <form
            className={`nav-search-form${searchOpen ? " nav-search-form--open" : ""}`}
            id="site-search"
            onSubmit={handleSearch}
            role="search"
          >
            <input
              aria-label="Search this page"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search..."
              type="search"
              value={searchQuery}
            />
            {searchMessage && <span role="status">{searchMessage}</span>}
          </form>
        </div>
      </nav>
    </header>
  );
}
