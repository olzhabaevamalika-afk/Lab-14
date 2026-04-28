'use client';

/**
 * ChatWindow component
 *
 * Renders the scrollable list of messages.  Automatically scrolls to the
 * bottom whenever a new message is appended.
 *
 * Props:
 *   messages    — array of message objects:
 *                   { id, type: 'message'|'system', sender?, content, timestamp? }
 *   currentUser — the local user's display name (used to decide bubble side)
 */

import { useEffect, useRef } from 'react';
import styles from './ChatWindow.module.css';

export default function ChatWindow({ messages, currentUser }) {
  // Ref attached to an invisible sentinel element at the bottom of the list.
  // Scrolling this element into view keeps the newest message visible.
  const bottomRef = useRef(null);

  // Scroll to bottom every time the messages array grows
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className={styles.window}>
      {messages.length === 0 && (
        <p className={styles.empty}>No messages yet. Say hello!</p>
      )}

      {messages.map((msg) => {
        // ---- System notification (user joined / left) ----
        if (msg.type === 'system') {
          return (
            <div key={msg.id} className={styles.system}>
              {msg.content}
            </div>
          );
        }

        // ---- Chat message ----
        const isOwn = msg.sender === currentUser;

        return (
          <div
            key={msg.id}
            className={`${styles.messageRow} ${
              isOwn ? styles.messageRowOwn : styles.messageRowOther
            }`}
          >
            {/* Don't show the sender label on the user's own messages */}
            {!isOwn && (
              <span className={styles.sender}>{msg.sender}</span>
            )}

            <div
              className={`${styles.bubble} ${
                isOwn ? styles.bubbleOwn : styles.bubbleOther
              }`}
            >
              {msg.content}
            </div>

            {/* Formatted timestamp — only show if we have one */}
            {msg.timestamp && (
              <span className={styles.timestamp}>
                {formatTime(msg.timestamp)}
              </span>
            )}
          </div>
        );
      })}

      {/* Invisible sentinel — scrolled into view on new messages */}
      <div ref={bottomRef} />
    </div>
  );
}

// -----------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------

/**
 * Formats an ISO timestamp string into a short HH:MM string.
 * Keeps bubbles uncluttered — full date available on hover if needed.
 *
 * @param {string} iso - ISO 8601 date string
 * @returns {string}   - e.g. "14:07"
 */
function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
