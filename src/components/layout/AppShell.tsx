'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth, UserRole, PRESET_USERS, ROLE_PERMISSIONS } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import {
  LayoutDashboard, ShoppingCart, ShoppingBag, Layers3, Package, ArrowRightLeft,
  Clock, Users, CreditCard, Truck, FileSpreadsheet, User, Bell, Wallet,
  Megaphone, LogOut, Sun, Moon, ShieldCheck, Check, ChevronDown, Lock, AlertTriangle,
  PenTool, Scissors, MessageSquare, X
} from 'lucide-react';
import ProjectChatWidget from '@/components/chat/ProjectChatWidget';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, switchRole, logout, canAccess } = useAuth();
  const { activeShift, inAppToast, dismissInAppToast, requestDesktopNotificationPermission } = useData();
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const allNavItems = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/' },
    { key: 'master-data', label: 'Master Data', icon: Layers3, href: '/master-data' },
    { key: 'pos-inhouse', label: 'POS Sales', icon: ShoppingCart, href: '/pos/inhouse' },
    { key: 'orders', label: 'Pesanan', icon: ShoppingBag, href: '/orders' },
    { key: 'chat', label: 'Group Chat', icon: MessageSquare, href: '/chat' },
    { key: 'desain', label: 'Desainer', icon: PenTool, href: '/desain' },
    { key: 'production', label: 'Production', icon: Scissors, href: '/production' },
    { key: 'qc', label: 'QC', icon: ShieldCheck, href: '/qc' },
    { key: 'vendor-pos', label: 'Buat PO', icon: Truck, href: '/vendor-pos' },
    { key: 'accounting', label: 'Accounting', icon: CreditCard, href: '/accounting' },
    { key: 'shifts', label: 'Kasir', icon: Clock, href: '/shifts' },
    { key: 'users', label: 'All Users', icon: Users, href: '/users' },
    { key: 'profile', label: 'Profil', icon: User, href: '/profile' },
  ];

  // Filter sidebar navigation items based on active user's permissions
  const filteredNavItems = allNavItems.filter((item) => canAccess(item.href));

  // Check if current route is authorized for active user
  const isRouteAuthorized = canAccess(pathname);

  // Helper to format breadcrumbs
  const getBreadcrumb = () => {
    if (pathname === '/') return { title: 'Dashboard', breadcrumb: 'Dashboard' };
    if (pathname.startsWith('/master-data')) return { title: 'Modul Master Data & Catalog', breadcrumb: 'Dashboard > Master Data' };
    if (pathname.startsWith('/pos/inhouse')) return { title: 'POS Sales Register', breadcrumb: 'Dashboard > POS Sales' };
    if (pathname.startsWith('/orders')) return { title: 'Manajemen & Detail Pesanan Sales', breadcrumb: 'Dashboard > Pesanan' };
    if (pathname.startsWith('/chat')) return { title: 'Modul Group Chat Proyek', breadcrumb: 'Dashboard > Group Chat' };
    if (pathname.startsWith('/desain')) return { title: 'Modul Desainer & Studio Mockup DTF', breadcrumb: 'Dashboard > Desainer' };
    if (pathname.startsWith('/production')) return { title: 'Modul Production Workshop Garment', breadcrumb: 'Dashboard > Production' };
    if (pathname.startsWith('/qc')) return { title: 'Modul Quality Control (QC) & Inspeksi', breadcrumb: 'Dashboard > QC' };
    if (pathname.startsWith('/vendor-pos')) return { title: 'Buat PO Vendor Garment', breadcrumb: 'Dashboard > Buat PO' };
    if (pathname.startsWith('/shifts')) return { title: 'Tutup Kasir & Audit Shift', breadcrumb: 'Dashboard > Shift Kasir' };
    if (pathname.startsWith('/accounting')) return { title: 'Accounting & Track Piutang Laporan', breadcrumb: 'Dashboard > Accounting' };
    if (pathname.startsWith('/users')) return { title: 'Kelola Akun System Login', breadcrumb: 'Dashboard > All Users' };
    if (pathname.startsWith('/profile')) return { title: 'Profil', breadcrumb: 'Dashboard > Profil' };
    return { title: 'POBO ERP', breadcrumb: 'Dashboard' };
  };

  const { title, breadcrumb } = getBreadcrumb();

  return (
    <div className="min-h-screen bg-[#242426] text-white flex">
      {/* ── Fixed Left Iconic Sidebar Navigation (Always Sticky/Fixed On Screen) ── */}
      <aside className="fixed left-0 top-0 bottom-0 h-screen w-[88px] bg-[#18181a] border-r border-[#2c2c30] flex flex-col justify-between items-center py-5 px-2 z-50">
        <div className="w-full flex flex-col items-center gap-6">
          {/* Winged Red POBO Logo */}
          <Link href="/" className="flex flex-col items-center gap-1 group">
            <div className="w-10 h-8 flex items-center justify-center">
              <svg className="w-8 h-8 fill-red-600 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                <path d="M12 2L2 19h20L12 2zm0 4l6.5 11h-13L12 6z" />
              </svg>
            </div>
          </Link>

          {/* Navigation Items Stacked Vertically with Icon + Text */}
          <nav className="w-full space-y-3 flex flex-col items-center overflow-y-auto max-h-[calc(100vh-160px)] no-scrollbar">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`w-full py-2.5 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-center transition-all ${
                    isActive
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 font-bold'
                      : 'text-gray-400 hover:bg-[#26262a] hover:text-white'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-300'}`} />
                  <span className="text-[10px] leading-tight font-medium tracking-tight break-words max-w-[70px]">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Power Logout Button */}
        <button
          onClick={logout}
          className="w-11 h-11 rounded-xl bg-[#242428] hover:bg-red-600/20 text-gray-400 hover:text-red-500 flex items-center justify-center transition-all border border-[#303036]"
          title="Keluar / Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </aside>

      {/* ── Main Content Area & Top Header (Shifted for fixed sidebar pl-[88px]) ── */}
      <div className="flex-1 flex flex-col min-w-0 pl-[88px]">
        {/* Top Header Bar */}
        <header className="h-16 bg-[#242426] border-b border-[#303036] px-8 flex items-center justify-between sticky top-0 z-30">
          {/* Shift Banner & Status */}
          <div className="flex items-center gap-3">
            <Link
              href="/shifts"
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1c1c1e] border border-[#38383e] text-xs hover:border-red-500/50 transition-all"
            >
              <span className={`w-2 h-2 rounded-full ${activeShift ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span className="text-gray-300 text-[11px] font-semibold">
                {activeShift ? `Shift Kasir: ${activeShift.shiftNumber} (${activeShift.cashierName})` : 'Tutup Kasir (Klik Buka Shift)'}
              </span>
            </Link>
          </div>

          {/* Centered POBO Brand Title */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-5 flex items-center justify-center">
              <svg className="w-6 h-6 fill-red-600" viewBox="0 0 24 24">
                <path d="M12 2L2 19h20L12 2zm0 4l6.5 11h-13L12 6z" />
              </svg>
            </div>
            <span className="font-extrabold text-xl tracking-widest text-white">POBO</span>
          </div>

          {/* Top Right User Info & All 7 Roles Switcher */}
          <div className="flex items-center gap-4">
            {/* Notifications Bell */}
            <button className="relative p-2 rounded-full bg-[#1c1c1e] text-gray-300 hover:text-white transition-all">
              <Bell className="w-4 h-4" />
              <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-600 text-[9px] font-bold text-white rounded-full flex items-center justify-center">
                2
              </span>
            </button>

            {/* User Profile Pill with 7 Roles Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-3 px-3.5 py-1 rounded-full bg-[#1c1c1e] border border-red-500/60 hover:bg-[#28282c] transition-all"
              >
                <div className="text-right">
                  <div className="text-xs font-bold text-white leading-tight">{user?.name || 'test'}</div>
                  <div className="text-[9px] text-gray-400 font-medium">Hak Akses: <span className="text-red-400 capitalize font-bold">{user?.roleLabel || user?.role}</span></div>
                </div>

                <div className="w-7 h-7 rounded-full bg-[#2e2e34] flex items-center justify-center text-gray-300 text-xs">
                  <User className="w-4 h-4 text-white" />
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {/* All 7 User Roles Quick Switcher Dropdown */}
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-[#18181a] border border-[#303038] rounded-2xl shadow-2xl p-2 z-50 space-y-1">
                  <div className="text-[10px] font-bold text-red-400 uppercase tracking-wider px-3 py-1.5 border-b border-[#282830] flex items-center justify-between">
                    <span>Switch Akses User (7 Role)</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-red-500" />
                  </div>

                  {(['admin', 'sales', 'design', 'accounting', 'qc', 'kasir', 'mitra'] as UserRole[]).map((r) => {
                    const preset = PRESET_USERS.find((u) => u.role === r);
                    const isActive = user?.role === r;

                    return (
                      <button
                        key={r}
                        onClick={() => {
                          switchRole(r);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-all ${
                          isActive
                            ? 'bg-red-600 text-white shadow-md shadow-red-600/30 font-bold'
                            : 'text-gray-300 hover:bg-[#242428]'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-xs capitalize flex items-center gap-1.5">
                            <span>{r.toUpperCase()}</span>
                            {r === 'admin' && <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/30 text-amber-300">Owner</span>}
                          </div>
                          <div className={`text-[10px] ${isActive ? 'text-white/80' : 'text-gray-400'}`}>{preset?.name}</div>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-white" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content View (Enforces Route Authorization Guard) */}
        <main className="flex-1 p-8 overflow-y-auto space-y-6">
          {/* Breadcrumb Title Header */}
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-white tracking-wide">{title}</h1>
            <div className="text-xs text-gray-400 font-medium">{breadcrumb}</div>
          </div>

          {isRouteAuthorized ? (
            children
          ) : (
            /* Restricted Access Warning View */
            <div className="p-12 text-center bg-[#1c1c1e] border border-[#2c2c32] rounded-2xl space-y-4 max-w-xl mx-auto my-12">
              <div className="w-14 h-14 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-extrabold text-white">AKSES DIBATASI (PERMISSION RESTRICTED)</h2>
              <p className="text-xs text-gray-400 leading-relaxed">
                Role Anda saat ini (<strong className="text-red-400 capitalize">{user?.roleLabel || user?.role}</strong>) tidak memiliki akses ke modul ini. Gunakan switcher role di pojok kanan atas jika ingin menguji role lain.
              </p>
              <div className="pt-2">
                <Link href="/" className="btn-primary text-xs">
                  Kembali ke Dashboard
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── Global In-App Real-Time Toast Notification Banner ── */}
      {inAppToast && (
        <div className="fixed top-5 right-5 z-50 max-w-sm w-full bg-[#181820] border border-red-500/50 rounded-2xl p-4 shadow-2xl shadow-red-950/40 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30 flex items-center justify-center shrink-0 mt-0.5">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-white">{inAppToast.senderName}</span>
                  {inAppToast.senderRole && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-medium">
                      {inAppToast.senderRole}
                    </span>
                  )}
                  {inAppToast.invoiceNo && (
                    <span className="text-[9px] font-mono text-red-400">
                      {inAppToast.invoiceNo}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                  {inAppToast.text}
                </p>
                <div className="pt-1 flex items-center gap-2">
                  <Link
                    href={inAppToast.roomId ? `/chat?roomId=${encodeURIComponent(inAppToast.roomId)}` : '/chat'}
                    onClick={dismissInAppToast}
                    className="text-[11px] font-bold text-red-400 hover:text-red-300 underline"
                  >
                    Buka Chat ➔
                  </Link>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {inAppToast.timestamp}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={dismissInAppToast}
              className="text-zinc-500 hover:text-white p-1 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
