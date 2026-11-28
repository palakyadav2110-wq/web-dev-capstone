import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const initialChats = [
  { id: "general", name: "General Chat", type: "group", members: 24, online: true, unread: 2, pinned: true, archived: false, muted: false, avatar: "🌐", messages: [
    { id: 1, sender: "Aarav", text: "Welcome to ChatSphere! 👋", time: "10:10 AM", reactions: { "👋": 2 } },
    { id: 2, sender: "Meera", text: "Hey everyone, how is your day going?", time: "10:14 AM", reactions: {} },
    { id: 3, sender: "Riya", text: "Anyone up for a study group later?", time: "10:18 AM", reactions: { "🔥": 1 } },
  ]},
  { id: "team", name: "Project Team", type: "group", members: 8, online: true, unread: 0, pinned: false, archived: false, muted: false, avatar: "👥", messages: [
    { id: 1, sender: "Kabir", text: "I pushed the latest changes.", time: "Yesterday", reactions: {} },
    { id: 2, sender: "Aarav", text: "Looks good! Let's review.", time: "Yesterday", reactions: {} },
  ]},
  { id: "riya", name: "Riya Sharma", type: "person", members: 1, online: true, unread: 1, pinned: false, archived: false, muted: false, avatar: "👩🏻", messages: [
    { id: 1, sender: "Riya Sharma", text: "Hi! Are you available?", time: "9:40 AM", reactions: {} },
  ]},
  { id: "kabir", name: "Kabir Singh", type: "person", members: 1, online: false, unread: 0, pinned: false, archived: false, muted: false, avatar: "🧑🏻", messages: [
    { id: 1, sender: "Kabir Singh", text: "Shared the project file.", time: "Yesterday", reactions: {} },
  ]},
];

const starterPeople = [
  { id: "p1", name: "Aarav Mehta", username: "@aarav", online: true, avatar: "🧑🏽" },
  { id: "p2", name: "Meera Kapoor", username: "@meera", online: true, avatar: "👩🏻" },
  { id: "p3", name: "Riya Sharma", username: "@riya", online: true, avatar: "👩🏻" },
  { id: "p4", name: "Kabir Singh", username: "@kabir", online: false, avatar: "🧑🏻" },
  { id: "p5", name: "Ishita Verma", username: "@ishita", online: false, avatar: "👩🏽" },
];

const emojis = ["❤️", "😂", "👍", "🔥", "👏", "😍", "🎉", "😮"];
const readStore = (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } };

function App() {
  const [user, setUser] = useState(readStore("cs_user", null));
  const [chats, setChats] = useState(readStore("cs_chats", initialChats));
  const [people, setPeople] = useState(starterPeople);
  const [activeId, setActiveId] = useState("general");
  const [tab, setTab] = useState("chats");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [editId, setEditId] = useState(null);
  const [chatSearch, setChatSearch] = useState("");
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [createType, setCreateType] = useState("group");
  const [newName, setNewName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [theme, setTheme] = useState(readStore("cs_theme", "dark"));
  const [accent, setAccent] = useState(readStore("cs_accent", "#6d7cff"));
  const [notifications, setNotifications] = useState(readStore("cs_notifications", [
    { id: 1, text: "Welcome to ChatSphere!", time: "Just now", read: false },
    { id: 2, text: "Your profile is ready to personalize.", time: "Just now", read: false },
  ]));
  const [bookmarks, setBookmarks] = useState(readStore("cs_bookmarks", []));
  const [pollDraft, setPollDraft] = useState(null);
  const [callType, setCallType] = useState("");
  const [profileDraft, setProfileDraft] = useState({ name: "", bio: "", status: "Available", avatar: "🙂" });
  const [loginMode, setLoginMode] = useState("login");
  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const fileRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => { localStorage.setItem("cs_chats", JSON.stringify(chats)); }, [chats]);
  useEffect(() => { localStorage.setItem("cs_user", JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem("cs_theme", JSON.stringify(theme)); }, [theme]);
  useEffect(() => { localStorage.setItem("cs_accent", JSON.stringify(accent)); }, [accent]);
  useEffect(() => { localStorage.setItem("cs_notifications", JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem("cs_bookmarks", JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [activeId, chats]);

  const activeChat = chats.find(c => c.id === activeId) || chats[0];
  const unreadTotal = notifications.filter(n => !n.read).length;
  const visibleChats = useMemo(() => chats.filter(c => !c.archived && (tab === "chats" || (tab === "groups" && c.type === "group") || (tab === "people" && c.type === "person")) && (c.name.toLowerCase().includes(search.toLowerCase()) || c.messages.some(m => (m.text || "").toLowerCase().includes(search.toLowerCase())))), [chats, tab, search]);
  const visibleMessages = activeChat?.messages.filter(m => !chatSearch || (m.text || "").toLowerCase().includes(chatSearch.toLowerCase())) || [];

  function addNotification(text) { setNotifications(n => [{ id: Date.now(), text, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), read: false }, ...n]); }
  function updateChat(id, updater) { setChats(prev => prev.map(c => c.id === id ? updater(c) : c)); }
  function login(e) {
    e.preventDefault();
    const name = loginName.trim() || loginEmail.split("@")[0] || "Guest";
    const u = { name, email: loginEmail, bio: "Hey there! I'm using ChatSphere.", status: "Available", avatar: name.charAt(0).toUpperCase() };
    setUser(u); setProfileDraft(u); addNotification(`Welcome, ${name}!`);
  }
  function logout() { setUser(null); setLoginPassword(""); }
  function send() {
    if (!draft.trim() && !pollDraft) return;
    if (editId) {
      updateChat(activeId, c => ({ ...c, messages: c.messages.map(m => m.id === editId ? { ...m, text: draft, edited: true } : m) }));
      setEditId(null); setDraft(""); return;
    }
    const message = { id: Date.now(), sender: user?.name || "You", text: draft.trim(), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), reactions: {}, reply: replyTo ? { sender: replyTo.sender, text: replyTo.text } : null, poll: pollDraft };
    updateChat(activeId, c => ({ ...c, messages: [...c.messages, message], unread: 0 }));
    setDraft(""); setReplyTo(null); setPollDraft(null);
  }
  function deleteMessage(mid) { updateChat(activeId, c => ({ ...c, messages: c.messages.filter(m => m.id !== mid) })); }
  function react(mid, emoji) { updateChat(activeId, c => ({ ...c, messages: c.messages.map(m => m.id === mid ? { ...m, reactions: { ...m.reactions, [emoji]: (m.reactions?.[emoji] || 0) + 1 } } : m) })); }
  function toggleBookmark(msg) { setBookmarks(prev => prev.some(b => b.id === msg.id) ? prev.filter(b => b.id !== msg.id) : [...prev, { ...msg, chatName: activeChat.name }]); }
  function pinMessage(mid) { updateChat(activeId, c => ({ ...c, messages: c.messages.map(m => ({ ...m, pinned: m.id === mid ? !m.pinned : m.pinned })) })); }
  function forwardMessage(msg) { const target = chats.find(c => c.id !== activeId); if (!target) return; setChats(prev => prev.map(c => c.id === target.id ? { ...c, messages: [...c.messages, { ...msg, id: Date.now(), sender: user.name, text: `Forwarded: ${msg.text}`, time: "Now" }] } : c)); addNotification(`Message forwarded to ${target.name}`); }
  function handleFiles(files) { Array.from(files || []).forEach(file => { const reader = new FileReader(); reader.onload = () => { const attachment = { name: file.name, size: file.size, data: reader.result, type: file.type }; updateChat(activeId, c => ({ ...c, messages: [...c.messages, { id: Date.now() + Math.random(), sender: user.name, text: "Shared an attachment", time: "Now", attachment, reactions: {} }] })); }; reader.readAsDataURL(file); }); }
  function createChat() {
    if (!newName.trim()) return;
    const id = `room-${Date.now()}`;
    const chat = { id, name: newName.trim(), type: createType, members: selectedMembers.length + 1, online: true, unread: 0, pinned: false, archived: false, muted: false, avatar: createType === "group" ? "👥" : "🏠", messages: [{ id: 1, sender: "System", text: `${newName} created! Welcome to the conversation.`, time: "Now", reactions: {} }] };
    setChats(prev => [chat, ...prev]); setActiveId(id); setTab("chats"); setShowCreate(false); setNewName(""); setSelectedMembers([]);
  }
  function saveProfile() { const next = { ...user, ...profileDraft }; setUser(next); setShowProfile(false); addNotification("Profile updated"); }
  function votePoll(msgId, optionIndex) { updateChat(activeId, c => ({ ...c, messages: c.messages.map(m => m.id === msgId ? { ...m, poll: { ...m.poll, votes: { ...(m.poll.votes || {}), [optionIndex]: ((m.poll.votes || {})[optionIndex] || 0) + 1 }, voted: true } } : m) })); }
  function exportChat() { const blob = new Blob([activeChat.messages.map(m => `${m.time} | ${m.sender}: ${m.text || "[attachment]"}`).join("\n")], { type: "text/plain" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${activeChat.name.replace(/\s/g, "_")}_chat.txt`; a.click(); URL.revokeObjectURL(url); }
  function toggleChatFlag(flag) { updateChat(activeId, c => ({ ...c, [flag]: !c[flag] })); }
  function archiveChat() { updateChat(activeId, c => ({ ...c, archived: !c.archived })); if (!activeChat.archived) setActiveId(chats.find(c => !c.archived && c.id !== activeId)?.id || "general"); }
  function markNotificationsRead() { setNotifications(prev => prev.map(n => ({ ...n, read: true }))); }

  if (!user) return <div className="login-page" style={{ "--accent": accent }}><div className="login-box"><div className="brand-mark">✦</div><h1>ChatSphere</h1><p className="muted">Connect. Chat. Share.</p><div className="auth-tabs"><button className={loginMode === "login" ? "selected" : ""} onClick={() => setLoginMode("login")}>Login</button><button className={loginMode === "signup" ? "selected" : ""} onClick={() => setLoginMode("signup")}>Sign up</button></div><form onSubmit={login}><label>{loginMode === "signup" ? "Your name" : "Name"}</label><input value={loginName} onChange={e => setLoginName(e.target.value)} placeholder="Enter your name" required/><label>Email</label><input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="you@example.com" required/><label>Password</label><input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder="Enter password" required/><button className="primary full" type="submit">{loginMode === "signup" ? "Create account" : "Continue"} →</button></form><p className="tiny muted">Demo authentication · Backend connection can be added</p></div></div>;

  return <div className={`app-shell ${theme}`} style={{ "--accent": accent }}>
    <aside className="sidebar">
      <div className="brand-row"><div className="brand-mark small">✦</div><span>ChatSphere</span><button className="icon-btn" title="Create chat" onClick={() => setShowCreate(true)}>＋</button></div>
      <div className="side-search"><span>⌕</span><input placeholder="Search chats..." value={search} onChange={e => setSearch(e.target.value)}/></div>
      <nav className="tabs"><button className={tab === "chats" ? "active" : ""} onClick={() => setTab("chats")}>💬 Chats</button><button className={tab === "groups" ? "active" : ""} onClick={() => setTab("groups")}>👥 Groups</button><button className={tab === "people" ? "active" : ""} onClick={() => setTab("people")}>👤 People</button></nav>
      <div className="list-heading">{tab === "people" ? "PEOPLE" : tab === "groups" ? "GROUPS" : "MESSAGES"} <span>{visibleChats.length}</span></div>
      <div className="chat-list">
        {tab === "people" ? people.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map(p => <div className="person-row" key={p.id} onClick={() => { const found = chats.find(c => c.name === p.name); if (found) setActiveId(found.id); else { const id = p.id; setChats(prev => [{ id, name: p.name, type: "person", members: 1, online: p.online, unread: 0, pinned: false, archived: false, muted: false, avatar: p.avatar, messages: [] }, ...prev]); setActiveId(id); } setTab("chats"); }}><div className="avatar">{p.avatar}<i className={p.online ? "online" : ""}/></div><div className="row-info"><strong>{p.name}</strong><small>{p.online ? "Online" : "Offline"}</small></div></div>) : visibleChats.map(c => <div className={`chat-row ${activeId === c.id ? "active" : ""}`} key={c.id} onClick={() => { setActiveId(c.id); updateChat(c.id, x => ({ ...x, unread: 0 })); }}><div className="avatar">{c.avatar}<i className={c.online ? "online" : ""}/></div><div className="row-info"><div className="row-title"><strong>{c.name}</strong>{c.pinned && <span>📌</span>}</div><small>{c.messages[c.messages.length - 1]?.text || "Start a conversation"}</small></div>{c.unread > 0 && <span className="unread">{c.unread}</span>}</div>)}
        {visibleChats.length === 0 && tab !== "people" && <div className="empty-list">No chats found.</div>}
      </div>
      <div className="sidebar-bottom"><button onClick={() => setShowNotifications(true)}>🔔 Notifications {unreadTotal > 0 && <b>{unreadTotal}</b>}</button><button onClick={() => setShowSettings(true)}>⚙️ Settings</button><div className="user-card" onClick={() => { setProfileDraft(user); setShowProfile(true); }}><div className="avatar">{user.avatar}</div><div><strong>{user.name}</strong><small>{user.status || "Available"}</small></div><span>•••</span></div></div>
    </aside>
    <main className="main-chat">
      <header className="chat-top"><div className="chat-heading"><div className="avatar">{activeChat.avatar}</div><div><h2>{activeChat.name}</h2><small>{activeChat.type === "group" ? `${activeChat.members} members` : activeChat.online ? "Online" : "Offline"}</small></div></div><div className="header-actions"><button className="icon-btn" title="Search messages" onClick={() => setShowChatSearch(v => !v)}>⌕</button><button className="icon-btn" title="Voice call UI" onClick={() => setCallType("voice")}>☎</button><button className="icon-btn" title="Video call UI" onClick={() => setCallType("video")}>▣</button><button className="icon-btn" title="Chat options" onClick={() => setShowSettings(true)}>•••</button></div></header>
    {showChatSearch && <div className="chat-search-bar"><input placeholder="Search messages in this chat..." value={chatSearch} onChange={e => setChatSearch(e.target.value)}/><button onClick={() => { setChatSearch(""); setShowChatSearch(false); }}>✕</button></div>}
      <div className="messages-area"><div className="day-divider"><span>Today</span></div>{visibleMessages.map(msg => <div className={`message-wrap ${msg.sender === user.name ? "mine" : ""}`} key={msg.id}><div className="message-bubble"><div className="msg-author">{msg.sender}</div>{msg.reply && <div className="reply-preview"><b>{msg.reply.sender}</b><span>{msg.reply.text}</span></div>}{msg.text && <div className="msg-text">{msg.text}{msg.edited && <small className="edited"> edited</small>}</div>}{msg.attachment && <div className="attachment">{msg.attachment.type?.startsWith("image/") ? <img src={msg.attachment.data} alt={msg.attachment.name}/> : <div className="file-card">📎 <a href={msg.attachment.data} download={msg.attachment.name}>{msg.attachment.name}</a></div>}<small>{(msg.attachment.size / 1024).toFixed(1)} KB</small></div>}{msg.poll && <div className="poll-card"><strong>📊 {msg.poll.question}</strong>{msg.poll.options.map((opt, i) => <button key={i} className="poll-option" onClick={() => votePoll(msg.id, i)}><span>{opt}</span><span>{msg.poll.votes?.[i] || 0} votes</span></button>)}</div>}{msg.voice && <div className="voice-card">🎙️ Voice message <button onClick={() => alert("Voice playback demo UI")}>▶ Play</button></div>}<div className="msg-footer"><span>{msg.time}</span>{msg.pinned && <span>📌</span>}</div>{Object.entries(msg.reactions || {}).filter(([, n]) => n > 0).map(([emoji, count]) => <button className="reaction" key={emoji} onClick={() => react(msg.id, emoji)}>{emoji} {count}</button>)}</div><div className="msg-actions"><button title="Reply" onClick={() => setReplyTo(msg)}>↩</button><button title="React" onClick={() => setShowEmoji(msg.id)}>☺</button><button title="Pin" onClick={() => pinMessage(msg.id)}>📌</button><button title="Bookmark" onClick={() => toggleBookmark(msg)}>⭐</button><button title="Forward" onClick={() => forwardMessage(msg)}>↗</button>{msg.sender === user.name && <><button title="Edit" onClick={() => { setEditId(msg.id); setDraft(msg.text); }}>✎</button><button title="Delete" onClick={() => deleteMessage(msg.id)}>🗑</button></>}</div>{showEmoji === msg.id && <div className="emoji-pop">{emojis.map(e => <button key={e} onClick={() => { react(msg.id, e); setShowEmoji(false); }}>{e}</button>)}</div>}</div>)}</div>
      <div ref={messagesEndRef}/>
      {replyTo && <div className="reply-bar"><span>Replying to <b>{replyTo.sender}</b>: {replyTo.text}</span><button onClick={() => setReplyTo(null)}>✕</button></div>}
      {pollDraft && <div className="reply-bar">📊 Poll ready: {pollDraft.question}<button onClick={() => setPollDraft(null)}>✕</button></div>}
      <div className="composer"><button className="icon-btn" title="Attach file" onClick={() => fileRef.current?.click()}>＋</button><input ref={fileRef} type="file" multiple hidden onChange={e => handleFiles(e.target.files)}/><button className="icon-btn" title="Emoji" onClick={() => setShowEmoji(v => v === "composer" ? false : "composer")}>☺</button>{showEmoji === "composer" && <div className="composer-emoji">{emojis.map(e => <button key={e} onClick={() => setDraft(d => d + e)}>{e}</button>)}</div>}<input className="draft-input" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder={editId ? "Edit message..." : "Write a message..."}/><button className="icon-btn" title="Create poll" onClick={() => { const q = prompt("Poll question?"); if (q) { const opts = prompt("Enter options separated by commas")?.split(",").map(x => x.trim()).filter(Boolean); if (opts?.length) setPollDraft({ question: q, options: opts, votes: {} }); } }}>📊</button><button className="icon-btn" title="Voice message demo" onClick={() => updateChat(activeId, c => ({ ...c, messages: [...c.messages, { id: Date.now(), sender: user.name, text: "", voice: true, time: "Now", reactions: {} }] }))}>🎙️</button><button className="send-btn" onClick={send}>{editId ? "Save" : "Send"} ➤</button></div>
    </main>
    {showProfile && <Modal title="Edit profile" onClose={() => setShowProfile(false)}><label>Name</label><input value={profileDraft.name || ""} onChange={e => setProfileDraft(p => ({ ...p, name: e.target.value }))}/><label>Bio</label><textarea value={profileDraft.bio || ""} onChange={e => setProfileDraft(p => ({ ...p, bio: e.target.value }))}/><label>Status</label><select value={profileDraft.status || "Available"} onChange={e => setProfileDraft(p => ({ ...p, status: e.target.value }))}><option>Available</option><option>Busy</option><option>At school</option><option>Do not disturb</option></select><label>Avatar / emoji</label><input value={profileDraft.avatar || ""} onChange={e => setProfileDraft(p => ({ ...p, avatar: e.target.value }))}/><button className="primary full" onClick={saveProfile}>Save profile</button></Modal>}
    {showNotifications && <Modal title="Notifications" onClose={() => setShowNotifications(false)}><button className="secondary full" onClick={markNotificationsRead}>Mark all as read</button>{notifications.map(n => <div className={`notification ${n.read ? "" : "unread-notice"}`} key={n.id}><div>{n.text}</div><small>{n.time}</small></div>)}<button className="secondary full" onClick={() => setNotifications([])}>Clear notifications</button></Modal>}
    {showSettings && <Modal title="Chat settings" onClose={() => setShowSettings(false)}><div className="setting-row"><span>Theme</span><button onClick={() => setTheme(t => t === "dark" ? "light" : "dark")}>{theme === "dark" ? "🌙 Dark" : "☀️ Light"} (toggle)</button></div><div className="setting-row"><span>Accent color</span><input type="color" value={accent} onChange={e => setAccent(e.target.value)}/></div><div className="setting-row"><span>Pin chat</span><button onClick={() => toggleChatFlag("pinned")}>{activeChat.pinned ? "Unpin" : "Pin"}</button></div><div className="setting-row"><span>Mute chat</span><button onClick={() => toggleChatFlag("muted")}>{activeChat.muted ? "Unmute" : "Mute"}</button></div><div className="setting-row"><span>Archive chat</span><button onClick={archiveChat}>{activeChat.archived ? "Unarchive" : "Archive"}</button></div><button className="secondary full" onClick={exportChat}>⬇ Export current chat</button><button className="secondary full" onClick={() => setShowProfile(true)}>Edit profile</button><button className="danger full" onClick={logout}>Logout</button></Modal>}
    {showCreate && <Modal title={createType === "group" ? "Create group" : "Create room"} onClose={() => setShowCreate(false)}><div className="auth-tabs"><button className={createType === "group" ? "selected" : ""} onClick={() => setCreateType("group")}>Group</button><button className={createType === "room" ? "selected" : ""} onClick={() => setCreateType("room")}>Room</button></div><label>{createType === "group" ? "Group name" : "Room name"}</label><input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Give it a name"/><label>Invite people</label>{people.map(p => <label className="member-option" key={p.id}><input type="checkbox" checked={selectedMembers.includes(p.id)} onChange={e => setSelectedMembers(prev => e.target.checked ? [...prev, p.id] : prev.filter(x => x !== p.id))}/>{p.avatar} {p.name}</label>)}<button className="primary full" onClick={createChat}>Create {createType}</button></Modal>}
    {callType && <Modal title={callType === "video" ? "Video call" : "Voice call"} onClose={() => setCallType("")}><div className="call-demo"><div className="call-avatar">{activeChat.avatar}</div><h2>{activeChat.name}</h2><p>Call interface preview</p><p className="muted">Real calls require WebRTC/signaling backend integration.</p><div className="call-controls"><button>🎙️</button><button>📹</button><button className="danger" onClick={() => setCallType("")}>✕ End</button></div></div></Modal>}
  </div>;
}

function Modal({ title, children, onClose }) { return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()}><header><h2>{title}</h2><button className="icon-btn" onClick={onClose}>✕</button></header><div className="modal-content">{children}</div></div></div>; }

createRoot(document.getElementById("root")).render(<App />);
