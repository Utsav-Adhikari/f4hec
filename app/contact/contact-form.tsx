"use client";

import { useState, type FormEvent } from "react";

export default function ContactForm() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setMessage("Thanks for testing! Your message was not sent.");
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label htmlFor="contact-name">Name</label>
      <input
        autoComplete="name"
        id="contact-name"
        name="name"
        required
        type="text"
      />

      <label htmlFor="contact-email">Email</label>
      <input
        autoComplete="email"
        id="contact-email"
        name="email"
        required
        type="email"
      />

      <label htmlFor="contact-message">Message</label>
      <textarea
        id="contact-message"
        name="message"
        required
        rows={5}
      />

      <button type="submit">Send</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
