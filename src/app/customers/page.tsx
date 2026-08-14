'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { Customer, POSOrder, INDONESIA_PROVINCES, INDONESIA_CITIES } from '@/lib/poboData';
import { Users, Search, Plus, Award, ShoppingBag, Eye, CreditCard, ChevronRight, X } from 'lucide-react';

export default function CustomersPage() {
  const { customers, orders, addCustomer } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustForHistory, setSelectedCustForHistory] = useState<Customer | null>(null);

  // New Customer Modal (Detail Lengkap)
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [teamName, setTeamName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      addCustomer({
        name,
        phone: phone || '081234567890',
        email: email || 'customer@pobo.co.id',
        address: address || 'Alamat Belum Diisi',
        teamName,
        city,
        province,
        postalCode,
        notes,
      });
      setShowAddModal(false);
      setName('');
      setPhone('');
      setEmail('');
      setTeamName('');
      setAddress('');
      setCity('');
      setProvince('');
      setPostalCode('');
      setNotes('');
      alert('Pelanggan Baru (Detail Lengkap) Berhasil Disimpan!');
    } catch (err: any) {
      alert(err.message || 'Pelanggan sudah terdaftar!');
    }
  };

  const getCustomerOrders = (customerName: string) => {
    return orders.filter((o) => o.customerName.toLowerCase() === customerName.toLowerCase());
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-red-500" />
              <span>Database Pelanggan, Riwayat Transaksi & Loyalty POS</span>
            </h1>
            <p className="text-xs text-gray-400">
              Koleksi total belanja kumulatif pelanggan, riwayat transaksi lengkap, dan status poin loyalty yang terkoneksi ke POS.
            </p>
          </div>

          <button onClick={() => setShowAddModal(true)} className="btn-primary text-xs">
            <Plus className="w-4 h-4" />
            <span>+ Tambah Pelanggan Baru</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl">
          <div className="input-search-wrapper">
            <Search className="search-icon-fixed" />
            <input
              type="text"
              placeholder="Cari pelanggan berdasarkan nama, HP, atau kode customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field input-with-search text-xs w-full"
            />
          </div>
        </div>

        {/* Customer Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCustomers.map((cust) => {
            const custOrders = getCustomerOrders(cust.name);
            return (
              <div
                key={cust.id}
                className="bg-[#181820] border border-[#282836] hover:border-red-500/40 p-5 rounded-2xl space-y-4 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#242432] text-gray-300">
                    {cust.code}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#242432] text-gray-300 border border-[#303040]">
                    {cust.transactionCount} Transaksi
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-sm text-white">{cust.name}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{cust.phone} | {cust.email}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase block font-semibold">Total Belanja</span>
                    <strong className="text-emerald-400 font-extrabold">Rp {cust.totalSpent.toLocaleString('id-ID')}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase block font-semibold">Sisa Piutang DP</span>
                    <strong className={cust.piutangBalance > 0 ? 'text-blue-400 font-extrabold' : 'text-gray-400'}>
                      Rp {cust.piutangBalance.toLocaleString('id-ID')}
                    </strong>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedCustForHistory(cust)}
                  className="w-full btn-secondary py-2 text-xs justify-center hover:bg-[#282836]"
                >
                  <Eye className="w-3.5 h-3.5 text-red-400" />
                  <span>Lihat Riwayat Transaksi ({custOrders.length})</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Modal Transaction History */}
        {selectedCustForHistory && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-2xl p-6 rounded-2xl space-y-4 max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-white">Riwayat Transaksi: {selectedCustForHistory.name}</h3>
                  <p className="text-xs text-gray-400">Total Akumulasi Belanja: <strong className="text-emerald-400">Rp {selectedCustForHistory.totalSpent.toLocaleString('id-ID')}</strong></p>
                </div>
                <button onClick={() => setSelectedCustForHistory(null)} className="text-gray-400 hover:text-white">✕</button>
              </div>

              <div className="overflow-y-auto space-y-3 flex-1 pr-1">
                {getCustomerOrders(selectedCustForHistory.name).length === 0 ? (
                  <div className="py-8 text-center text-xs text-gray-500">Belum ada riwayat transaksi POS tercatat.</div>
                ) : (
                  getCustomerOrders(selectedCustForHistory.name).map((o) => (
                    <div key={o.id} className="p-4 rounded-xl bg-[#14141a] border border-[#282836] space-y-2 text-xs">
                      <div className="flex items-center justify-between font-bold text-white">
                        <span>{o.posNumber} ({o.date})</span>
                        <span className="text-red-400">Rp {o.grandTotal.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="text-[11px] text-gray-400">
                        Status: <strong className="text-emerald-400">{o.paymentStatus}</strong> | Payment: {o.paymentType}
                      </div>

                      <div className="pt-2 border-t border-[#282836] space-y-1">
                        {o.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between text-[11px] text-gray-300">
                            <span>• {it.name} ({it.qty} pcs)</span>
                            <span>Rp {it.subtotal.toLocaleString('id-ID')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal Add Customer (Detail Lengkap - Persis Screenshot User) */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-2xl p-6 rounded-2xl space-y-4 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
              <div className="border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Tambah Pelanggan Baru (Detail Lengkap)</h3>
                <p className="text-xs text-gray-400">Lengkapi informasi identitas & alamat pengiriman pelanggan.</p>
              </div>

              <form onSubmit={handleCreateCustomer} className="space-y-4 text-xs">
                {/* Row 1: Nama & HP */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Nama Lengkap / Perusahaan *</label>
                    <input
                      type="text"
                      placeholder="Masukkan nama pelanggan..."
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Nomor HP / WhatsApp *</label>
                    <input
                      type="text"
                      placeholder="mis: 081298765432..."
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                {/* Row 2: Email & Team Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Email Notifikasi</label>
                    <input
                      type="email"
                      placeholder="email@pelanggan.com..."
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Nama Tim (opsional)</label>
                    <input
                      type="text"
                      placeholder="mis: FC Bandung, SC Riders..."
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                {/* Row 3: Alamat Lengkap */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Alamat Lengkap Pengiriman *</label>
                  <textarea
                    rows={3}
                    placeholder="Masukkan jalan, no rumah, RT/RW, kelurahan, kecamatan..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                {/* Row 4: Kota, Provinsi, Kode Pos */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Kota / Kabupaten (All Indonesia)</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="input-field text-xs bg-[#14141a]"
                    >
                      <option value="">Pilih Kota / Kabupaten</option>
                      {INDONESIA_CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Provinsi (All Indonesia)</label>
                    <select
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="input-field text-xs bg-[#14141a]"
                    >
                      <option value="">Pilih Provinsi...</option>
                      {INDONESIA_PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Kode Pos</label>
                    <input
                      type="text"
                      placeholder="mis: 12190..."
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="input-field text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Row 5: Catatan Khusus */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Catatan Khusus Pelanggan</label>
                  <input
                    type="text"
                    placeholder="mis: Minta patokan dekat masjid, pengiriman via JNE YES..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary text-xs px-5">
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs px-6 bg-red-600 hover:bg-red-700">
                    Simpan Pelanggan Baru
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
