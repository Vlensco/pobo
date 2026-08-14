'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import { User, Key, Wallet, Mail, Edit3, Lock } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();

  const [emailNotif, setEmailNotif] = useState(user?.emailNotification || 'Belum Diatur');
  const [bankName, setBankName] = useState('Belum Diatur');
  const [bankAccount, setBankAccount] = useState('Belum Diatur');

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);

  const [inputEmail, setInputEmail] = useState('');
  const [inputBank, setInputBank] = useState('');
  const [inputAcc, setInputAcc] = useState('');

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 3 Columns Card Grid Matching Screenshot Exact Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Informasi Pribadi */}
          <div className="bg-[#1c1c1e] border border-[#2c2c32] rounded-2xl p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#2c2c32] pb-3">
                <User className="w-4 h-4 text-gray-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-300">INFORMASI PRIBADI</h2>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">NAMA LENGKAP</div>
                  <div className="font-bold text-white text-sm mt-0.5">{user?.name || 'test'}</div>
                </div>

                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">TINGKAT AKSES</div>
                  <div className="mt-1">
                    <span className="bg-red-600/30 border border-red-500/40 text-red-400 text-[10px] font-bold px-2.5 py-0.5 rounded-md uppercase">
                      {user?.roleLabel || 'Sales'}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">USERNAME LOGIN</div>
                  <div className="font-bold text-gray-300 mt-0.5">{user?.username || 'testsales'}</div>
                </div>

                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">EMAIL NOTIFIKASI</div>
                  <div className="text-gray-400 italic mt-0.5">{emailNotif}</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowEmailModal(true)}
              className="w-full btn-secondary py-2.5 text-xs justify-center bg-[#26262a] hover:bg-[#303036] border-[#383840]"
            >
              <Mail className="w-4 h-4 text-gray-300" />
              <span>Atur Email</span>
            </button>
          </div>

          {/* Card 2: Keamanan Akun */}
          <div className="bg-[#1c1c1e] border border-[#2c2c32] rounded-2xl p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#2c2c32] pb-3">
                <Key className="w-4 h-4 text-gray-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-300">KEAMANAN AKUN</h2>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed">
                Pastikan akun anda tetap aman dengan memperbarui kata sandi secara berkala. Gunakan kombinasi huruf, angka, dan simbol.
              </p>
            </div>

            <button
              onClick={() => setShowPasswordModal(true)}
              className="w-full btn-secondary py-2.5 text-xs justify-center bg-[#26262a] hover:bg-[#303036] border-[#383840]"
            >
              <Lock className="w-4 h-4 text-gray-300" />
              <span>Ubah Kata Sandi</span>
            </button>
          </div>

          {/* Card 3: Informasi Pencairan */}
          <div className="bg-[#1c1c1e] border border-[#2c2c32] rounded-2xl p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#2c2c32] pb-3">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-gray-400" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-gray-300">INFORMASI PENCAIRAN</h2>
                </div>
                <button
                  onClick={() => setShowBankModal(true)}
                  className="text-[11px] text-red-400 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Ubah Data</span>
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">BANK PENERIMA</div>
                  <div className="text-gray-400 italic mt-0.5">{bankName}</div>
                </div>

                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">NOMOR REKENING TUJUAN</div>
                  <div className="mt-1">
                    <span className="bg-[#242428] border border-[#303036] text-gray-400 text-xs px-3 py-1 rounded-md font-mono inline-block">
                      {bankAccount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Atur Email */}
        {showEmailModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#1c1c1e] border border-[#2c2c32] w-full max-w-md p-6 rounded-2xl space-y-4">
              <h3 className="font-bold text-sm text-white">Atur Email Notifikasi</h3>
              <input
                type="email"
                placeholder="Masukkan email..."
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
                className="input-field text-xs"
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowEmailModal(false)} className="btn-secondary text-xs">Batal</button>
                <button
                  onClick={() => {
                    if (inputEmail) setEmailNotif(inputEmail);
                    setShowEmailModal(false);
                  }}
                  className="btn-primary text-xs"
                >
                  Simpan Email
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Change Password */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#1c1c1e] border border-[#2c2c32] w-full max-w-md p-6 rounded-2xl space-y-4">
              <h3 className="font-bold text-sm text-white">Ubah Kata Sandi</h3>
              <input type="password" placeholder="Kata Sandi Lama..." className="input-field text-xs" />
              <input type="password" placeholder="Kata Sandi Baru..." className="input-field text-xs" />
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowPasswordModal(false)} className="btn-secondary text-xs">Batal</button>
                <button
                  onClick={() => {
                    alert('Kata sandi berhasil diperbarui!');
                    setShowPasswordModal(false);
                  }}
                  className="btn-primary text-xs"
                >
                  Simpan Kata Sandi
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Change Bank Info */}
        {showBankModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#1c1c1e] border border-[#2c2c32] w-full max-w-md p-6 rounded-2xl space-y-4">
              <h3 className="font-bold text-sm text-white">Ubah Informasi Pencairan Bank</h3>
              <input
                type="text"
                placeholder="Nama Bank (mis: BCA, Mandiri)..."
                value={inputBank}
                onChange={(e) => setInputBank(e.target.value)}
                className="input-field text-xs"
              />
              <input
                type="text"
                placeholder="Nomor Rekening..."
                value={inputAcc}
                onChange={(e) => setInputAcc(e.target.value)}
                className="input-field text-xs"
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowBankModal(false)} className="btn-secondary text-xs">Batal</button>
                <button
                  onClick={() => {
                    if (inputBank) setBankName(inputBank);
                    if (inputAcc) setBankAccount(inputAcc);
                    setShowBankModal(false);
                  }}
                  className="btn-primary text-xs"
                >
                  Simpan Data Bank
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
