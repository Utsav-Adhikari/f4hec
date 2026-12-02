"use client";

import { useState, type FormEvent } from "react";

export default function NewsletterForm() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setMessage("Thanks for testing! Your email address was not saved.");
  }

  return (
    <>
      <p className="newsletter-test-notice">
        Test mode: email addresses are not saved.
      </p>
      <form className="newsletter-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          autoComplete="email"
          id="newsletter-email"
          name="email"
          placeholder="Enter your email"
          required
          type="email"
        />
        <button type="submit">Subscribe</button>
      </form>
      {message && (
        <p className="newsletter-form-message" role="status">
          {message}
        </p>
      )}
    </>
  );
}
