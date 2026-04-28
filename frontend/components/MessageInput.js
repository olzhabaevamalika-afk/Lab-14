'use client';

/**
 * MessageInput component
 *
 * Renders the text input bar at the bottom of the chat.
 * Supports sending via the Send button or pressing Enter (Shift+Enter
 * inserts a newline instead so multi-line drafts are possible).
 *
 * Props:
 *   onSend(content: string) — called with the trimmed message text
 *   disabled                — true when the WebSocket is not connected
 */

import { useState, useRef } from 'react';
import styles from './MessageInput.module.css';

export default function MessageInput({ onSend, disabled }) {
  const [draft, setDraft] = useState('');
  const textareaRef = useRef(null);

  // -----------------------------------------------------------------------
  // Submit handler — shared by button click and Enter key
  // -----------------------------------------------------------------------
  function submit() {
    const trimmed = draft.trim();
    if (!trimmed || disabled) return;

    onSend(trimmed);

    // Clear the draft and restore focus so the user can type the next message
    setDraft('');
    textareaRef.current?.focus();
  }

  // -----------------------------------------------------------------------
  // Keyboard handler — Enter sends, Shift+Enter inserts newline
  // -----------------------------------------------------------------------
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // don't add a newline on plain Enter
      submit();
    }
  }

  return (
    <div className={styles.bar}>
      <textarea
        ref={textareaRef}
        className={styles.input}
        rows={1}
        placeholder={disabled ? 'Connecting…' : 'Type a message…'}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        maxLength={2000}
      />

      <button
        className={styles.sendBtn}
        onClick={submit}
        disabled={disabled || draft.trim().length === 0}
        aria-label="Send message"
      >
        {/* Inline SVG send arrow — no icon library needed */}
        <svg className={styles.sendIcon} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
        </svg>
      </button>
    </div>
  );
}
