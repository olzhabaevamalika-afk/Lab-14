'use client';

/**
 * UserJoin component
 *
 * Renders a full-screen overlay with a form that lets the user pick a
 * display name before entering the chat room.
 *
 * Props:
 *   onJoin(username: string) — called when the form is submitted with
 *                              a valid (non-empty) username
 */

import { useState } from 'react';
import styles from './UserJoin.module.css';

export default function UserJoin({ onJoin }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();

    const trimmed = value.trim();

    // Basic validation — must be at least 2 chars, at most 50
    if (trimmed.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 50) {
      setError('Name must be 50 characters or fewer.');
      return;
    }

    // Clear any previous error and pass the username up to the parent
    setError('');
    onJoin(trimmed);
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <h1 className={styles.title}>Welcome!</h1>
        <p className={styles.subtitle}>Choose a display name to join the chat</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            className={styles.input}
            type="text"
            placeholder="Your name…"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={50}
            autoFocus
            autoComplete="off"
          />

          {/* Show validation error inline */}
          {error && <span className={styles.error}>{error}</span>}

          <button
            className={styles.button}
            type="submit"
            disabled={value.trim().length === 0}
          >
            Join Chat
          </button>
        </form>
      </div>
    </div>
  );
}
