'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, PRESET_USERS, UserRole } from '@/context/AuthContext';
import { ShieldCheck, User, Lock, ArrowRight, Check } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password123');

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username)) {
      router.push('/');
    }
  };

  const handleQuickRoleSelect = (role: UserRole) => {
    const target = PRESET_USERS.find((u) => u.role === role);
    if (target) {
      login(target.username, role);
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#101014] text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Glow decorative effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-lg bg-[#181820] border border-[#282836] rounded-3xl p-8 space-y-6 shadow-2xl relative z-10">
        {/* Brand Logo & Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-red-600 flex items-center justify-center font-bold text-white shadow-xl shadow-red-600/30 mx-auto">
            <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
              <path d="M12 2L2 19h20L12 2zm0 4l6.5 11h-13L12 6z" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold tracking-wider text-white">POBO ERP</h1>
          <p className="text-xs text-gray-400">Masuk ke Portal Akses Modul POS, Accounting, Design & QC</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleFormLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300">Username / ID Login</label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username (mis: admin, sales, design, accounting, qc, kasir, mitra)..."
                required
                className="input-field pl-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300">Kata Sandi (Password)</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="input-field pl-9 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-primary py-3 text-xs justify-center shadow-lg shadow-red-600/30 font-bold"
          >
            <span>Masuk ke Sistem POBO</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Role Selector Box for Demo Testing (All 7 Roles) */}
        <div className="pt-4 border-t border-[#282836] space-y-3">
          <div className="text-[10px] font-bold text-red-400 uppercase tracking-wider text-center">
            Pilih Akses Cepat User (7 Role Lengkap)
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PRESET_USERS.map((u) => (
              <button
                key={u.id}
                onClick={() => handleQuickRoleSelect(u.role)}
                className="p-2.5 rounded-xl bg-[#14141a] border border-[#282836] hover:border-red-500/50 text-left transition-all group"
              >
                <div className="text-[11px] font-bold text-white group-hover:text-red-400 flex items-center justify-between">
                  <span>{u.role.toUpperCase()}</span>
                </div>
                <div className="text-[10px] text-gray-300 font-semibold truncate mt-0.5">{u.name}</div>
                <div className="text-[9px] text-gray-500">{u.roleLabel}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
