'use client';

import React, { useState, useEffect, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { ProjectRoom, ChatMessage, POSOrder, getSenderTheme } from '@/lib/poboData';
import {
  MessageSquare, Send, Search, Image as ImageIcon,
  Paperclip, FileText, Bell, Check, ShieldCheck,
  User, Clock, Phone, MapPin, Link2, ExternalLink,
  ChevronRight, Download, Filter, Eye, AlertCircle, Volume2,
  X, ZoomIn, ZoomOut, RotateCcw, Bot
} from 'lucide-react';
import { playMessageChime } from '@/lib/soundEffects';
import { compressImageFile } from '@/lib/imageCompressor';

export default function GroupChatPage() {
  const { projectRooms, chatMessages, sendChatMessage, requestDesktopNotificationPermission, exportAndSendTranscript, orders } = useData();
  const { user } = useAuth();

  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'active' | 'archived'>('active');
  const [hasNotificationPermission, setHasNotificationPermission] = useState(false);

  // Attachment state (Image/Link)
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const [attachmentFileName, setAttachmentFileName] = useState<string | null>(null);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  // Image Lightbox / Scrollwheel Zoom & Pan state
  const [zoomedImage, setZoomedImage] = useState<{ url: string; title?: string } | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset zoom & pan when modal opens / image changes
  useEffect(() => {
    if (zoomedImage) {
      setZoomScale(1);
      setPanOffset({ x: 0, y: 0 });
      setIsDragging(false);
    }
  }, [zoomedImage]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedImage(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle Mouse Wheel Zoom on Lightbox Image
  const handleWheelZoom = (e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const zoomFactor = e.deltaY < 0 ? 0.2 : -0.2;
    setZoomScale((prev) => Math.min(Math.max(0.5, Number((prev + zoomFactor).toFixed(2))), 5.0));
  };

  // Handle Drag Panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomScale > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomScale > 1) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Role-based room visibility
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

  // Filtered rooms
  const filteredRooms = userVisibleRooms.filter((r) => {
    const matchStatus = r.status === filterMode;
    const matchSearch =
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Support auto-selecting room from notification link query param (?roomId=xxx)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const queryRoomId = urlParams.get('roomId');
      if (queryRoomId && projectRooms.some((r) => r.id === queryRoomId)) {
        setActiveRoomId(queryRoomId);
        return;
      }
    }
    if (!activeRoomId && filteredRooms.length > 0) {
      setActiveRoomId(filteredRooms[0].id);
    }
  }, [filteredRooms, activeRoomId, projectRooms]);

  // Check notification permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setHasNotificationPermission(Notification.permission === 'granted');
    }
  }, []);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeRoomId]);

  const activeRoom = projectRooms.find((r) => r.id === activeRoomId) || filteredRooms[0];
  const activeOrder = orders.find((o) => o.id === activeRoom?.orderId);
  const currentMessages = chatMessages.filter((m) => m.roomId === activeRoomId);

  // Handle Photo/File selection with Smart HD 250KB Compression
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      try {
        const compressed = await compressImageFile(file, 250);
        setAttachmentFileName(`${compressed.fileName} (${compressed.compressedSizeKb} KB)`);
        setAttachmentPreview(compressed.dataUrl);
      } catch (err) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setAttachmentFileName(file.name);
          setAttachmentPreview(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    } else {
      setAttachmentFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachmentPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Clipboard Paste (Ctrl+V Image / Screenshot Support with HD 250KB Optimizer)
  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf('image') !== -1) {
        e.preventDefault();
        const file = item.getAsFile();
        if (!file) continue;

        const generatedName = `Screenshot_${new Date().getHours()}${new Date().getMinutes()}${new Date().getSeconds()}.webp`;
        try {
          const compressed = await compressImageFile(file, 250, generatedName);
          setAttachmentFileName(`${generatedName} (${compressed.compressedSizeKb} KB)`);
          setAttachmentPreview(compressed.dataUrl);
        } catch (err) {
          const reader = new FileReader();
          reader.onload = (event) => {
            setAttachmentFileName(generatedName);
            setAttachmentPreview(event.target?.result as string);
          };
          reader.readAsDataURL(file);
        }
        break;
      }
    }
  };

  // Global window paste listener for instant Ctrl+V anywhere on chat page
  useEffect(() => {
    const handleGlobalPaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          if (!file) continue;

          const generatedName = `Screenshot_${new Date().getHours()}${new Date().getMinutes()}${new Date().getSeconds()}.webp`;
          try {
            const compressed = await compressImageFile(file, 250, generatedName);
            setAttachmentFileName(`${generatedName} (${compressed.compressedSizeKb} KB)`);
            setAttachmentPreview(compressed.dataUrl);
          } catch (err) {
            const reader = new FileReader();
            reader.onload = (event) => {
              setAttachmentFileName(generatedName);
              setAttachmentPreview(event.target?.result as string);
            };
            reader.readAsDataURL(file);
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [activeRoomId]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !attachmentPreview && !linkUrl.trim()) || !activeRoomId) return;

    const senderName = user?.name || 'Staff Operator';
    const senderRole = user?.role || 'Staff';

    let finalMessage = inputText.trim();
    if (linkUrl.trim()) {
      finalMessage = finalMessage
        ? `${finalMessage}\n\nLink Referensi: ${linkUrl.trim()}`
        : `Link Referensi: ${linkUrl.trim()}`;
    }

    sendChatMessage(
      activeRoomId,
      senderName,
      senderRole,
      finalMessage || (attachmentFileName ? `Mengirim berkas: ${attachmentFileName}` : ''),
      attachmentPreview || undefined,
      attachmentFileName || undefined
    );

    // Reset Form
    setInputText('');
    setAttachmentPreview(null);
    setAttachmentFileName(null);
    setLinkUrl('');
    setShowLinkInput(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRequestPermission = async () => {
    const granted = await requestDesktopNotificationPermission();
    setHasNotificationPermission(granted);
    if (granted) {
      playMessageChime();
      try {
        new Notification('POBO ERP - Notifikasi Desktop Aktif', {
          body: 'Notifikasi pop-up berhasil diaktifkan. Anda akan menerima pesan real-time dari tim produksi & desain.',
          icon: '/favicon.ico',
        });
      } catch (e) {}
    }
  };

  const handleTestNotificationPing = () => {
    playMessageChime();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('POBO Test Ping - Notifikasi Berhasil!', {
          body: `Halo ${user?.name || 'User'}, notifikasi pop-up desktop Anda berfungsi secara normal dan real-time.`,
          icon: '/favicon.ico',
        });
      } else {
        handleRequestPermission();
      }
    }
  };

  return (
    <AppShell>
      <div className="w-full space-y-3">
        {/* Full-width Top Action Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#24242e] pb-3 px-1">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
              <MessageSquare className="w-5 h-5 text-red-500" />
              <span>Modul Group Chat Proyek</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Ruang koordinasi real-time tim Sales, Desain, Produksi, dan Quality Control per nomor pesanan.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!hasNotificationPermission ? (
              <button
                type="button"
                onClick={handleRequestPermission}
                className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md animate-pulse"
              >
                <Bell className="w-4 h-4" />
                <span>Izinkan Notifikasi Pop-up Desktop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleTestNotificationPing}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                title="Klik untuk menguji bunyi dan pop-up notifikasi desktop Windows"
              >
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Uji Notifikasi Pop-up</span>
              </button>
            )}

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
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <FileText className="w-3.5 h-3.5 text-zinc-400" />
                <span>Transkrip ke Gmail</span>
              </button>
            )}
          </div>
        </div>

        {/* ── FULL SCREEN FLUID 3-COLUMN CHAT WORKSPACE ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 h-[calc(100vh-140px)] min-h-[600px] w-full">
          {/* 1. LEFT COLUMN: ROOMS LIST (3 Cols) */}
          <div className="lg:col-span-3 bg-[#16161c] border border-[#24242e] rounded-2xl flex flex-col overflow-hidden shadow-xl">
            {/* Search & Status Filter */}
            <div className="p-3 border-b border-[#24242e] bg-[#111116] space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-200">
                <span>Daftar Room Proyek</span>
                <span className="text-[10px] text-zinc-400">{filteredRooms.length} Room</span>
              </div>

              {/* Filter Tabs */}
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-[#16161c] border border-[#24242e] text-[10px] font-semibold text-center">
                <button
                  type="button"
                  onClick={() => setFilterMode('active')}
                  className={`py-1.5 rounded-lg transition-all ${
                    filterMode === 'active' ? 'bg-red-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Aktif
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('archived')}
                  className={`py-1.5 rounded-lg transition-all ${
                    filterMode === 'archived' ? 'bg-red-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Selesai / Arsip
                </button>
              </div>

              {/* Search input */}
              <div className="input-search-wrapper">
                <Search className="search-icon-fixed text-zinc-500" />
                <input
                  type="text"
                  placeholder="Cari invoice atau customer..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field input-with-search text-xs w-full bg-[#16161c] border-[#24242e]"
                />
              </div>
            </div>

            {/* Rooms List */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#24242e] p-1.5 space-y-1">
              {filteredRooms.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 text-xs">
                  Tidak ada room proyek yang cocok.
                </div>
              ) : (
                filteredRooms.map((room) => {
                  const isSelected = room.id === activeRoomId;
                  const roomMsgs = chatMessages.filter((m) => m.roomId === room.id);
                  const lastMsg = roomMsgs[roomMsgs.length - 1];

                  return (
                    <div
                      key={room.id}
                      onClick={() => setActiveRoomId(room.id)}
                      className={`p-3 rounded-xl cursor-pointer transition-all space-y-1.5 ${
                        isSelected
                          ? 'bg-[#20202c] border border-red-500/80 shadow-md'
                          : 'bg-[#121218] border border-transparent hover:bg-[#181820]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-red-400 text-xs">{room.invoiceNumber}</span>
                        <span className="text-[10px] text-zinc-500 font-mono">{room.lastMessageAt || room.createdAt}</span>
                      </div>

                      <div className="font-semibold text-zinc-100 text-xs truncate">
                        {room.customerName}
                      </div>

                      <p className="text-[11px] text-zinc-400 truncate">
                        {lastMsg ? `${lastMsg.senderName}: ${lastMsg.text}` : 'Belum ada pesan.'}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 2. CENTER COLUMN: ACTIVE CHAT CONVERSATION (6 Cols) */}
          <div className="lg:col-span-6 bg-[#16161c] border border-[#24242e] rounded-2xl flex flex-col overflow-hidden shadow-xl">
            {activeRoom ? (
              <>
                {/* Chat Room Header */}
                <div className="p-3.5 border-b border-[#24242e] bg-[#111116] flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-white">{activeRoom.invoiceNumber}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-medium border border-zinc-700">
                        {activeRoom.customerName}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Anggota: {activeRoom.members.map((m) => `${m.name} (${m.role})`).join(', ')}
                    </p>
                  </div>

                  <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${
                    activeRoom.status === 'active'
                      ? 'bg-zinc-800 text-emerald-400 border border-zinc-700'
                      : 'bg-zinc-900 text-zinc-500'
                  }`}>
                    {activeRoom.status === 'active' ? 'Live Active' : 'Archived'}
                  </span>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#111116] text-xs">
                  {currentMessages.map((msg) => {
                    const isSys =
                      msg.isSystemEvent ||
                      msg.senderRole === 'System' ||
                      msg.senderName.toLowerCase().includes('system') ||
                      msg.senderName.toLowerCase().includes('bot');

                    // ── 1. DISTINCT SYSTEM EVENT NOTIFICATION CARD ───────────
                    if (isSys) {
                      return (
                        <div key={msg.id} className="flex justify-center my-3">
                          <div className="max-w-xl px-3.5 py-1.5 rounded-xl bg-[#141824] border border-blue-500/25 text-zinc-300 text-xs shadow-sm flex items-center gap-2.5">
                            <div className="w-5 h-5 rounded-md bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                              <Bot className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 text-[11px] leading-relaxed">
                              <span className="font-bold text-blue-400 mr-1.5">[SISTEM POBO]:</span>
                              <span>{msg.text.replace(/^[🎮🚀🎨✅\s]+/, '')}</span>
                            </div>
                            <span className="text-[10px] text-zinc-500 font-mono shrink-0">{msg.timestamp}</span>
                          </div>
                        </div>
                      );
                    }

                    const isMe = msg.senderName === (user?.name || '');
                    const theme = getSenderTheme(msg.senderName, msg.senderRole);
                    const initial = (msg.senderName || 'U').charAt(0).toUpperCase();

                    // ── 2. USER CHAT BUBBLE (Distinct color per team member) ──
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] px-1">
                          {!isMe && (
                            <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${theme.avatarBg}`}>
                              {initial}
                            </span>
                          )}
                          <strong className={isMe ? 'text-zinc-300' : theme.nameColor}>
                            {isMe ? 'Anda' : msg.senderName}
                          </strong>
                          <span className={`px-1.5 py-0.2 rounded font-semibold text-[9px] ${isMe ? 'bg-zinc-800 text-zinc-400 border border-zinc-700' : theme.badgeBg}`}>
                            {msg.senderRole}
                          </span>
                          <span className="text-zinc-500 font-mono">{msg.timestamp}</span>
                        </div>

                        <div
                          className={`p-3 rounded-2xl max-w-[80%] leading-relaxed ${
                            isMe
                              ? 'bg-red-600 text-white rounded-tr-none shadow-sm'
                              : `bg-[#181820] text-zinc-200 rounded-tl-none border ${theme.bubbleBorder}`
                          }`}
                        >
                          <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.text}</p>

                          {/* Image Attachment Preview with Click-to-Zoom */}
                          {msg.attachmentUrl && msg.attachmentUrl.startsWith('data:image') && (
                            <div className="mt-2 pt-2 border-t border-white/20">
                              <div
                                onClick={() =>
                                  setZoomedImage({
                                    url: msg.attachmentUrl!,
                                    title: msg.attachmentName || 'Foto Desain / Screenshot',
                                  })
                                }
                                className="relative group cursor-pointer overflow-hidden rounded-lg inline-block"
                                title="Klik untuk membuka & perbesar foto (Scroll Wheel Zoom)"
                              >
                                <img
                                  src={msg.attachmentUrl}
                                  alt="Attachment"
                                  className="max-h-56 rounded-lg object-contain bg-black/40 p-1 border border-white/10 transition-transform group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white font-semibold text-xs rounded-lg">
                                  <ZoomIn className="w-4 h-4" />
                                  <span>Buka &amp; Zoom</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Generic Attachment File */}
                          {msg.attachmentUrl && !msg.attachmentUrl.startsWith('data:image') && (
                            <div className="mt-2 pt-2 border-t border-white/20">
                              <a
                                href={msg.attachmentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] underline flex items-center gap-1 hover:text-white"
                              >
                                <Paperclip className="w-3.5 h-3.5" />
                                <span>{msg.attachmentName || 'Lihat Berkas'}</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Attachment Previews */}
                {(attachmentPreview || showLinkInput) && (
                  <div className="p-3 bg-[#14141a] border-t border-[#24242e] space-y-2 text-xs">
                    {attachmentPreview && (
                      <div className="flex items-center justify-between p-2 rounded-xl bg-[#1a1a24] border border-[#2c2c3e]">
                        <div className="flex items-center gap-2">
                          <img src={attachmentPreview} alt="Preview" className="w-10 h-10 rounded object-cover" />
                          <span className="font-mono text-zinc-300 text-xs">{attachmentFileName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAttachmentPreview(null);
                            setAttachmentFileName(null);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="text-zinc-400 hover:text-red-400 text-xs font-bold"
                        >
                          Batal
                        </button>
                      </div>
                    )}

                    {showLinkInput && (
                      <div className="flex items-center gap-2">
                        <Link2 className="w-4 h-4 text-zinc-400" />
                        <input
                          type="text"
                          placeholder="Tempel link desain (Canva, Google Drive, Figma, Pinterest)..."
                          value={linkUrl}
                          onChange={(e) => setLinkUrl(e.target.value)}
                          className="input-field text-xs flex-1 bg-[#181820] border-[#24242e]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLinkInput(false)}
                          className="text-zinc-400 hover:text-zinc-200 text-xs"
                        >
                          Tutup
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Chat Input Bar with Ctrl+V Paste Support */}
                <form onSubmit={handleSendMessage} onPaste={handlePaste} className="p-3 border-t border-[#24242e] bg-[#111116] flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all"
                    title="Kirim Foto / Mockup / Dokumen"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLinkInput(!showLinkInput)}
                    className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all"
                    title="Kirim Link Canva/Drive/Figma"
                  >
                    <Link2 className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    placeholder="Ketik pesan (atau tekan Ctrl+V untuk tempel screenshot/gambar)..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onPaste={handlePaste}
                    className="input-field text-xs flex-1 bg-[#16161c] border-[#24242e]"
                  />

                  <button
                    type="submit"
                    disabled={!inputText.trim() && !attachmentPreview && !linkUrl.trim()}
                    className="btn-primary text-xs py-2 px-4 bg-red-600 hover:bg-red-700 font-bold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed shadow-md text-white"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-500 text-xs">
                Pilih salah satu room di sebelah kiri untuk membuka percakapan.
              </div>
            )}
          </div>

          {/* 3. RIGHT COLUMN: PROJECT & ORDER DETAIL PANEL (3 Cols) */}
          <div className="lg:col-span-3 bg-[#16161c] border border-[#24242e] rounded-2xl flex flex-col overflow-hidden shadow-xl p-4 space-y-4">
            <div className="border-b border-[#24242e] pb-2.5 flex items-center justify-between">
              <span className="font-bold text-xs text-zinc-200 uppercase tracking-wider">
                Informasi Pesanan
              </span>
              <span className="text-[10px] text-zinc-400 font-mono">
                {activeOrder?.invoiceNumber || '-'}
              </span>
            </div>

            {activeOrder ? (
              <div className="space-y-3.5 text-xs overflow-y-auto pr-1">
                {/* Customer Snapshot */}
                <div className="p-3 rounded-xl bg-[#111116] border border-[#24242e] space-y-1">
                  <span className="text-[10px] text-zinc-500 font-semibold block">Pelanggan:</span>
                  <strong className="text-zinc-200 block text-xs">{activeOrder.customerName}</strong>
                  <span className="text-zinc-400 text-[11px]">{activeOrder.teamName || 'Customer Umum'}</span>
                  <div className="pt-1 text-[11px] text-zinc-400 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-zinc-500" />
                    <span>{activeOrder.customerPhone || '-'}</span>
                  </div>
                </div>

                {/* SLA & Production Spec */}
                <div className="p-3 rounded-xl bg-[#111116] border border-[#24242e] space-y-1.5 text-[11px]">
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Paket SLA:</span>
                    <strong className="text-zinc-200">{activeOrder.packageType}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Kain / Bahan:</span>
                    <span className="text-zinc-300">{activeOrder.fabricName || 'Cotton Combed 24s'}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Tipe Cetak:</span>
                    <span className="text-zinc-300">{activeOrder.productionType || 'Sablon DTF'}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Deadline Fix Desain:</span>
                    <span className="text-red-400 font-mono font-bold">{activeOrder.fixDesignDeadline || 'H+1'}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1">
                  <span className="text-zinc-400 text-[11px] font-semibold">Daftar Item ({activeOrder.items.length}):</span>
                  <div className="divide-y divide-[#24242e] border border-[#24242e] rounded-xl overflow-hidden bg-[#111116]">
                    {activeOrder.items.map((it) => (
                      <div key={it.id} className="p-2 flex items-center justify-between text-[11px]">
                        <span className="text-zinc-300 truncate">{it.name}</span>
                        <span className="font-bold text-zinc-200 shrink-0 ml-2">{it.qty} pcs</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stage Progress */}
                <div className="p-3 rounded-xl bg-[#111116] border border-[#24242e] space-y-1.5">
                  <span className="text-[10px] text-zinc-500 font-semibold block">Tahap Saat Ini:</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-red-950 text-red-300 font-bold border border-red-500/40 text-[11px]">
                      Tahap {activeOrder.currentStage || 'Desain'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-zinc-500 text-xs py-8">
                Tidak ada data pesanan terkait.
              </div>
            )}
          </div>
        </div>

        {/* ── INTERACTIVE SCROLLWHEEL ZOOM & PAN LIGHTBOX MODAL ─────────────── */}
        {zoomedImage && (
          <div
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-200 select-none"
            onClick={() => setZoomedImage(null)}
          >
            {/* Modal Controls Header */}
            <div
              className="w-full max-w-5xl flex items-center justify-between p-3.5 bg-[#181822] border border-zinc-700/60 rounded-t-2xl mb-1 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-red-500" />
                <span className="font-bold text-xs truncate max-w-sm sm:max-w-md">
                  {zoomedImage.title || 'Foto Pratinjau Desain'}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-[10px] font-mono text-zinc-300 border border-zinc-700">
                  {Math.round(zoomScale * 100)}%
                </span>
              </div>

              {/* Interactive Zoom Controls & Actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomScale((prev) => Math.min(prev + 0.25, 5.0))}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs transition-all"
                  title="Perbesar (Zoom In)"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setZoomScale((prev) => Math.max(prev - 0.25, 0.5))}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs transition-all"
                  title="Perkecil (Zoom Out)"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setZoomScale(1);
                    setPanOffset({ x: 0, y: 0 });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center gap-1 transition-all"
                  title="Reset Zoom 1:1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="text-[11px]">100%</span>
                </button>

                <a
                  href={zoomedImage.url}
                  download={zoomedImage.title || 'pobo_image.webp'}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                  title="Unduh Berkas Gambar Asli"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh</span>
                </a>

                <button
                  type="button"
                  onClick={() => setZoomedImage(null)}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-red-600 text-zinc-300 hover:text-white transition-all ml-1"
                  title="Tutup (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Interactive Full Resolution Canvas Stage with Mouse Wheel Zoom & Drag Pan */}
            <div
              onWheel={handleWheelZoom}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onDoubleClick={() => {
                if (zoomScale > 1) {
                  setZoomScale(1);
                  setPanOffset({ x: 0, y: 0 });
                } else {
                  setZoomScale(2);
                }
              }}
              className={`w-full max-w-5xl h-[80vh] flex items-center justify-center overflow-hidden p-4 bg-[#111116] border border-zinc-800 rounded-b-2xl shadow-2xl relative select-none ${
                zoomScale > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={zoomedImage.url}
                alt="Zoomed preview"
                draggable={false}
                style={{
                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale})`,
                  transition: isDragging ? 'none' : 'transform 0.12s ease-out',
                }}
                className="max-w-full max-h-full object-contain rounded-xl shadow-2xl pointer-events-none"
              />

              {/* Scroll Wheel Zoom Hint Pill */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] text-zinc-400 flex items-center gap-2 pointer-events-none">
                <span>Gunakan <strong>Scroll Wheel Mouse</strong> untuk Zoom In / Zoom Out</span>
                <span>•</span>
                <span>Klik 2x untuk Toggle 200%</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
