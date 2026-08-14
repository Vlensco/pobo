'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { ProjectRoom, ChatMessage } from '@/lib/poboData';
import {
  MessageSquare, Send, X, Users, Image as ImageIcon,
  Minimize2, Maximize2, Bell, BellRing, Check, ChevronRight,
  Search, ShieldAlert, Paperclip, CheckCircle2, UserCheck, FileText
} from 'lucide-react';

interface ProjectChatProps {
  initialOrderId?: string;
  isFloating?: boolean;
  onClose?: () => void;
}

export default function ProjectChatWidget({ initialOrderId, isFloating = false, onClose }: ProjectChatProps) {
  const { projectRooms, chatMessages, sendChatMessage, requestDesktopNotificationPermission, exportAndSendTranscript, orders } = useData();
  const { user } = useAuth();

  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [hasNotificationPermission, setHasNotificationPermission] = useState(false);
  const [filterMode, setFilterMode] = useState<'active' | 'archived'>('active');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Role-Based Room Filtering: Superadmin views all; Staff only views assigned/member rooms
  const userVisibleRooms = projectRooms.filter((r) => {
    if (!user || user.role === 'admin') return true;
    const isMember = r.members.some(
      (m) =>
        m.name.toLowerCase().includes(user.name.toLowerCase()) ||
        m.role.toLowerCase() === user.role.toLowerCase()
    );
    const order = orders.find((o) => o.id === r.orderId);
    const isAssigned = order?.stageHistory?.some(
      (s) => s.assignedTo?.toLowerCase().includes(user.name.toLowerCase())
    );
    return isMember || isAssigned;
  });

  // Set initial room if provided
  useEffect(() => {
    if (initialOrderId) {
      const found = userVisibleRooms.find((r) => r.orderId === initialOrderId);
      if (found) {
        setActiveRoomId(found.id);
      }
    } else if (!activeRoomId && userVisibleRooms.length > 0) {
      const firstActive = userVisibleRooms.find((r) => r.status === 'active') || userVisibleRooms[0];
      setActiveRoomId(firstActive.id);
    }
  }, [initialOrderId, userVisibleRooms]);

  // Check notification permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setHasNotificationPermission(Notification.permission === 'granted');
    }
  }, []);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeRoomId]);

  const activeRoom = userVisibleRooms.find((r) => r.id === activeRoomId) || projectRooms.find((r) => r.id === activeRoomId);
  const currentMessages = chatMessages.filter((m) => m.roomId === activeRoomId);

  // Filtered rooms list
  const filteredRooms = userVisibleRooms.filter((r) => {
    const matchStatus = r.status === filterMode;
    const matchSearch =
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleRequestPermission = async () => {
    const granted = await requestDesktopNotificationPermission();
    setHasNotificationPermission(granted);
    if (granted) {
      alert('Notifikasi desktop berhasil diaktifkan. Anda akan menerima notifikasi saat ada pesan baru.');
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeRoomId) return;

    const senderName = user?.name || 'Staff Operator';
    const senderRole = user?.role || 'Staff';

    sendChatMessage(activeRoomId, senderName, senderRole, inputText.trim());
    setInputText('');
  };

  // ── IN-PAGE EMBEDDED MODE ──────────────────────────────────────────────────
  if (!isFloating) {
    return (
      <div className="bg-[#16161c] border border-[#24242e] rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[560px]">
        {/* Chat Header */}
        <div className="p-4 border-b border-[#24242e] bg-[#111116] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-zinc-800 text-zinc-300 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-white">
                  Group Chat Proyek: {activeRoom?.invoiceNumber || 'Project Room'}
                </h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  activeRoom?.status === 'active'
                    ? 'bg-zinc-800 text-emerald-400 border border-zinc-700'
                    : 'bg-zinc-900 text-zinc-500'
                }`}>
                  {activeRoom?.status === 'active' ? 'Live Active' : 'Archived'}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Customer: <strong className="text-zinc-200">{activeRoom?.customerName}</strong> • Anggota:{' '}
                {activeRoom?.members.map((m) => `${m.name} (${m.role})`).join(', ') || 'Sales, Desainer, Produksi'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeRoom?.orderId && (
              <button
                type="button"
                onClick={async () => {
                  const email = prompt(
                    `Kirimkan transkrip lengkap percakapan ${activeRoom.invoiceNumber} ke alamat Gmail:`,
                    'cs@pobo.co.id'
                  );
                  if (email) {
                    const res = await exportAndSendTranscript(activeRoom.orderId, email);
                    if (res.success) {
                      alert(`Transkrip berhasil dikirim ke: ${email}`);
                      if (res.transcriptUrl) {
                        window.open(res.transcriptUrl, '_blank');
                      }
                    } else {
                      alert(res.message);
                    }
                  }
                }}
                className="px-2.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
                title="Kompilasi & Kirim Transkrip Percakapan ke Gmail"
              >
                <FileText className="w-3.5 h-3.5 text-zinc-400" />
                <span>Transkrip ke Gmail</span>
              </button>
            )}

            {!hasNotificationPermission && (
              <button
                type="button"
                onClick={handleRequestPermission}
                className="px-2.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
                title="Aktifkan notifikasi desktop"
              >
                <Bell className="w-3.5 h-3.5 text-zinc-400" />
                <span>Notifikasi Desktop</span>
              </button>
            )}
          </div>
        </div>

        {/* Messages List Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#111116] text-xs">
          {currentMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-2">
              <MessageSquare className="w-6 h-6 text-zinc-600" />
              <p>Belum ada pesan di proyek ini.</p>
            </div>
          ) : (
            currentMessages.map((msg) => {
              if (msg.isSystemEvent) {
                return (
                  <div key={msg.id} className="flex justify-center my-2">
                    <div className="px-3 py-1 rounded-full bg-[#181820] border border-[#24242e] text-[10px] text-zinc-400 flex items-center gap-1.5">
                      <span>{msg.text}</span>
                      <span className="text-zinc-600 font-mono">({msg.timestamp})</span>
                    </div>
                  </div>
                );
              }

              const isMe = msg.senderName === (user?.name || '');
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
                >
                  <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 px-1">
                    <span className="font-semibold text-zinc-300">{msg.senderName}</span>
                    <span className="px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                      {msg.senderRole}
                    </span>
                    <span className="text-zinc-500 font-mono">{msg.timestamp}</span>
                  </div>

                  <div
                    className={`p-3 rounded-2xl max-w-[75%] leading-relaxed ${
                      isMe
                        ? 'bg-red-600 text-white rounded-tr-none shadow-sm'
                        : 'bg-[#181820] text-zinc-200 rounded-tl-none border border-[#282834]'
                    }`}
                  >
                    <p className="text-xs whitespace-pre-wrap">{msg.text}</p>
                    {msg.attachmentUrl && (
                      <div className="mt-2 pt-2 border-t border-white/20">
                        <a
                          href={msg.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] underline flex items-center gap-1 hover:text-white"
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>{msg.attachmentName || 'Lihat Berkas Lampiran'}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-[#24242e] bg-[#111116] flex items-center gap-2">
          <input
            type="text"
            placeholder="Ketik pesan ke tim proyek (Sales, Desain, Produksi, QC)..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="input-field text-xs flex-1 bg-[#16161c] border-[#24242e]"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="btn-primary text-xs py-2 px-4 bg-red-600 hover:bg-red-700 font-bold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm text-white"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim</span>
          </button>
        </form>
      </div>
    );
  }

  // ── FLOATING GLOBAL DRAWER MODE ────────────────────────────────────────────
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {/* Floating Messenger Box */}
      {!isMinimized && (
        <div className="w-[360px] sm:w-[400px] h-[520px] bg-[#16161c] border border-[#282834] rounded-2xl shadow-2xl flex flex-col overflow-hidden mb-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="p-3 bg-[#111116] border-b border-[#24242e] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-zinc-800 text-zinc-200 flex items-center justify-center">
                <MessageSquare className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-white">Project Messenger</h4>
                <p className="text-[10px] text-zinc-400">
                  {userVisibleRooms.length} Room {user?.role === 'admin' ? '(Superadmin View)' : 'Terkait'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {!hasNotificationPermission && (
                <button
                  type="button"
                  onClick={handleRequestPermission}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
                  title="Aktifkan notifikasi desktop"
                >
                  <Bell className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>

              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Room Selector Dropdown */}
          <div className="p-2 border-b border-[#24242e] bg-[#14141a]">
            {userVisibleRooms.length === 0 ? (
              <div className="text-[11px] text-zinc-500 py-1 text-center">
                Tidak ada room proyek yang terkait dengan akun Anda.
              </div>
            ) : (
              <select
                value={activeRoomId || ''}
                onChange={(e) => setActiveRoomId(e.target.value)}
                className="w-full text-xs font-semibold bg-[#1a1a24] text-zinc-200 border border-[#282834] rounded-lg px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-red-500"
              >
                {userVisibleRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.invoiceNumber} - {r.customerName} ({r.status})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2.5 bg-[#111116] text-xs">
            {currentMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-1.5 text-center px-4">
                <MessageSquare className="w-6 h-6 text-zinc-600" />
                <p className="text-xs">Mulai koordinasi teknis tim proyek di room ini.</p>
              </div>
            ) : (
              currentMessages.map((msg) => {
                if (msg.isSystemEvent) {
                  return (
                    <div key={msg.id} className="flex justify-center my-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#181820] border border-[#24242e] text-[9px] text-zinc-400">
                        {msg.text}
                      </span>
                    </div>
                  );
                }

                const isMe = msg.senderName === (user?.name || '');
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-0.5`}
                  >
                    <div className="text-[9px] text-zinc-500 px-1">
                      <strong className="text-zinc-400">{msg.senderName}</strong> ({msg.senderRole}) • {msg.timestamp}
                    </div>
                    <div
                      className={`p-2 rounded-xl max-w-[85%] text-xs ${
                        isMe
                          ? 'bg-red-600 text-white rounded-tr-none shadow-sm'
                          : 'bg-[#181820] text-zinc-200 rounded-tl-none border border-[#282834]'
                      }`}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-2 border-t border-[#24242e] bg-[#111116] flex items-center gap-1.5">
            <input
              type="text"
              placeholder="Ketik pesan..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="input-field text-xs flex-1 bg-[#16161c] border-[#24242e] py-1.5 px-2.5"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || !activeRoomId}
              className="p-2 rounded-xl bg-red-600 hover:bg-red-700 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Trigger Pill */}
      {isMinimized && (
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="px-3.5 py-2 rounded-full bg-[#16161c] hover:bg-[#20202a] border border-[#282834] text-white text-xs font-bold flex items-center gap-2 shadow-2xl transition-all"
        >
          <MessageSquare className="w-4 h-4 text-red-500" />
          <span>Project Messenger</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </button>
      )}
    </div>
  );
}
