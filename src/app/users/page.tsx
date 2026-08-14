'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PRESET_USERS, User, UserRole } from '@/context/AuthContext';
import {
  Users, Search, Plus, UserCheck, ShieldCheck, Mail, Lock, Key, CheckCircle2, Eye, X
} from 'lucide-react';

export default function UsersPage() {
  const [userList, setUserList] = useState<User[]>(PRESET_USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [selectedUserDetail, setSelectedUserDetail] = useState<User | null>(null);

  // Add User Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('sales');
  const [newEmail, setNewEmail] = useState('');

  // Filter users
  const filteredUsers = userList.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.emailNotification && u.emailNotification.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole = roleFilter === 'All' || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newUsername.trim()) return;

    const roleLabels: Record<UserRole, string> = {
      admin: 'Super Admin / Owner',
      sales: 'Sales Officer',
      design: 'Lead Designer',
      accounting: 'Finance & Accounting',
      qc: 'QC Inspector',
      kasir: 'Kasir Inhouse',
      mitra: 'Mitra Partner',
    };

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: newName,
      username: newUsername.toLowerCase().trim(),
      role: newRole,
      roleLabel: roleLabels[newRole] || 'User',
      emailNotification: newEmail || `${newUsername}@pobo.co.id`,
    };

    setUserList((prev) => [newUser, ...prev]);
    setShowAddModal(false);
    setNewName('');
    setNewUsername('');
    setNewEmail('');
    alert(`Akun User Baru "${newUser.name}" (${newUser.roleLabel}) Berhasil Dibuat!`);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-red-500" />
              <span>Modul All Users & Akun System Login</span>
            </h1>
            <p className="text-xs text-gray-400">
              Daftar seluruh akun pengguna yang dapat login ke sistem POBO ERP (Super Admin, Sales Officer, Kasir, Lead Designer, Accounting, QC).
            </p>
          </div>

          <button onClick={() => setShowAddModal(true)} className="btn-primary text-xs py-2 px-4">
            <Plus className="w-4 h-4" />
            <span>+ Tambah Akun User Baru</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="input-search-wrapper flex-1">
            <Search className="search-icon-fixed" />
            <input
              type="text"
              placeholder="Cari user berdasarkan nama, username, atau email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field input-with-search text-xs w-full"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="text-xs font-bold text-gray-400 shrink-0">Filter Role:</span>
            {(['All', 'admin', 'sales', 'kasir', 'design', 'accounting', 'qc'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  roleFilter === r
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'bg-[#14141a] text-gray-400 hover:text-white border border-[#282836]'
                }`}
              >
                {r === 'All' ? 'Semua User' : r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Users Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredUsers.map((usr) => (
            <div
              key={usr.id}
              className="bg-[#181820] border border-[#282836] hover:border-red-500/50 p-5 rounded-2xl space-y-4 transition-all flex flex-col justify-between shadow-xl"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/30 font-bold uppercase">
                    @{usr.username}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-500/30">
                    Aktif
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/30 text-red-400 flex items-center justify-center font-extrabold text-lg shrink-0">
                    {usr.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-sm text-white">{usr.name}</h3>
                    <p className="text-xs text-red-400 font-bold">{usr.roleLabel}</p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-1 text-xs text-gray-300">
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Mail className="w-3.5 h-3.5 text-gray-500" />
                    <span>{usr.emailNotification || `${usr.username}@pobo.co.id`}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Key className="w-3.5 h-3.5 text-gray-500" />
                    <span>Akses Login System Active</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedUserDetail(usr)}
                className="w-full btn-secondary text-xs py-2 justify-center bg-[#242432] hover:bg-red-600 hover:text-white transition-all border-[#38384a]"
              >
                <Eye className="w-4 h-4" />
                <span>Cek Detail Akun</span>
              </button>
            </div>
          ))}
        </div>

        {/* Modal Detail User */}
        {selectedUserDetail && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Detail Akun User</h3>
                <button onClick={() => setSelectedUserDetail(null)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#14141a] border border-[#282836]">
                  <div className="w-12 h-12 rounded-xl bg-red-600/20 text-red-400 flex items-center justify-center font-bold text-lg">
                    {selectedUserDetail.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">{selectedUserDetail.name}</h4>
                    <p className="text-red-400 font-semibold">{selectedUserDetail.roleLabel}</p>
                  </div>
                </div>

                <div className="space-y-2 p-3 rounded-xl bg-[#14141a] border border-[#282836] text-gray-300">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Username:</span>
                    <strong className="font-mono text-white">@{selectedUserDetail.username}</strong>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-400">Role ID:</span>
                    <strong className="text-white uppercase">{selectedUserDetail.role}</strong>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-400">Email Notifikasi:</span>
                    <strong className="text-gray-200">{selectedUserDetail.emailNotification}</strong>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => setSelectedUserDetail(null)} className="btn-primary text-xs px-5">
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Add New User */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Tambah Akun User Login Baru</h3>
                <p className="text-xs text-gray-400">Buat kredensial login untuk staf sales, kasir, atau tim internal.</p>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nama Lengkap *</label>
                  <input
                    type="text"
                    placeholder="mis: Agus Sales..."
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Username Login *</label>
                  <input
                    type="text"
                    placeholder="mis: agussales..."
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="input-field text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Role Hak Akses *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="input-field text-xs bg-[#14141a]"
                  >
                    <option value="sales">Sales Officer</option>
                    <option value="kasir">Kasir Inhouse</option>
                    <option value="admin">Super Admin / Owner</option>
                    <option value="design">Lead Designer</option>
                    <option value="accounting">Finance & Accounting</option>
                    <option value="qc">QC Inspector</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Email Notifikasi</label>
                  <input
                    type="email"
                    placeholder="email@pobo.co.id..."
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="btn-secondary text-xs px-4"
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs px-5">
                    Simpan Akun User
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
