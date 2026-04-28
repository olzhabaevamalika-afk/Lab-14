'use client';

/**
 * Main chat page — Client Component.
 *
 * Responsibilities:
 *   1. Show the UserJoin screen if no username has been chosen yet
 *   2. Load message history from the REST API on mount
 *   3. Manage the WebSocket lifecycle (open → send → receive → close)
 *   4. Pass state and callbacks down to child components
 *
 * 'use client' is required here because we use React hooks (useState,
 * useEffect, useRef) and browser APIs (WebSocket, fetch).
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import UserJoin     from '../components/UserJoin';
import ChatWindow   from '../components/ChatWindow';
import MessageInput from '../components/MessageInput';
import styles       from './page.module.css';

export default function ChatPage() {
  // The display name the user picked on the join screen (null = not joined)
  const [username, setUsername] = useState(null);

  // Flat array of message objects: { id, type, sender?, content, timestamp? }
  // type is either 'message' (chat) or 'system' (join/leave notice)
  const [messages, setMessages] = useState([]);


  // Tracks whether the WebSocket is currently OPEN
  const [connected, setConnected] = useState(false);


  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Ref to the WebSocket instance so event handlers can access it without
  // triggering re-renders when it changes
  const wsRef = useRef(null);

  // -----------------------------------------------------------------------
  // Fetch the last 50 messages from the REST API to populate history
  // This runs once after the user sets their username.
  // -----------------------------------------------------------------------
  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/messages`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();

      // Normalise the Mongoose documents into the same shape used by the
      // WebSocket message handler so ChatWindow only needs one format
      setMessages(
        data.map((m) => ({
          id:        m._id,
          type:      'message',
          sender:    m.sender,
          content:   m.content,
          timestamp: m.createdAt,
        }))
      );
    } catch (err) {
      console.error('[Chat] Failed to load history:', err.message);
    }
  }, []);

  // -----------------------------------------------------------------------
  // Open WebSocket connection once the user has joined
  // -----------------------------------------------------------------------
  useEffect(() => {
    // Nothing to do until the user picks a username
    if (!username) return;

    // Load chat history from the REST endpoint while the WS handshake happens
    loadHistory();

    // Create a new WebSocket connection to the backend
    const ws = new WebSocket(process.env.NEXT_PUBLIC_WS_URL);
    wsRef.current = ws;

    // --- Connection opened ---
    ws.onopen = () => {
      setConnected(true);
      // Identify this client to the server so it can attach a username
      // to every subsequent message
      ws.send(JSON.stringify({ type: 'join', username }));
    };

    // --- Incoming message from the server ---
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      // Both 'message' and 'system' payloads are appended to the list.
      // Use Date.now() as a fallback id for system messages (they have none).
      setMessages((prev) => [
        ...prev,
        { ...msg, id: msg.id ?? `sys-${Date.now()}` },
      ]);
    };

    // --- Connection closed ---
    ws.onclose = () => {
      setConnected(false);
    };

    ws.onerror = (err) => {
      console.error('[Chat] WebSocket error:', err);
    };

    // Cleanup: close the socket when the component unmounts or username changes
    return () => {
      ws.close();
    };
  }, [username, loadHistory]);

  // -----------------------------------------------------------------------
  // Send a chat message — called by MessageInput
  // -----------------------------------------------------------------------
  const sendMessage = useCallback((content) => {
    // Only send if the socket is open; drop silently otherwise
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'message', content }));
    }
  }, []);


  useEffect(() => {
    const delay = setTimeout(() => {
      if(!search.trim()){
        setSearchResults([]);
        setIsSearching(false);
        return;
      }
      setIsSearching(true);

      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/messages/search?q={search}`)
      .then(res => res.json())
      .then(data => {
        setSearchResults(data);
        setIsSearching(false);
      })
      .catch(()=> 
        setIsSearching(false));
    }, 300);
    return () => clearTimeout(delay);
  }, [search]);

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  // Show join screen before the user has entered a username
  if (!username) {
    return <UserJoin onJoin={setUsername} />;
  }

  return (
    <div className={styles.container}>
      {/* ---- App header ---- */}
      <header className={styles.header}>
        <div style={{padding:"10px"}}>
          <input
          placeholder="Search messages..." value={search} onChange={(e) => setSearch(e.target.value)}
          style={{width: "100%",
            padding: "8px",
            borderRadius: "8px",
            border: "1px solid #ccc"
          }}
          />
        </div>
        <h1 className={styles.title}>Simple Chat</h1>
        <span className={connected ? styles.statusOnline : styles.statusOffline}>
          {connected ? '● Connected' : '○ Disconnected'}
        </span>
      </header>

      {/* ---- Scrollable message list ---- */}
      <ChatWindow messages={search.trim() ? searchResults: messages} currentUser={username} />

      {/* ---- Message composer ---- */}
      <MessageInput onSend={sendMessage} disabled={!connected} />
    </div>
  );
}
