'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, Check, X, Sparkles } from 'lucide-react';

interface DateTimePickerProps {
  value: string; // ISO format "YYYY-MM-DDTHH:mm" or "YYYY-MM-DD HH:mm"
  onChange: (val: string) => void;
  label?: string;
  placeholder?: string;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
  required?: boolean;
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function DateTimePicker({
  value,
  onChange,
  label,
  placeholder = 'YYYY-MM-DD HH:mm atau pilih...',
  readOnly = false,
  disabled = false,
  className = '',
  required = false,
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse current value
  const parseDateTime = (str: string): { date: Date; isValid: boolean } => {
    if (!str) return { date: new Date(), isValid: false };
    const normalized = str.replace('T', ' ');
    const d = new Date(str.includes('T') ? str : str.replace(' ', 'T'));
    if (!isNaN(d.getTime())) {
      return { date: d, isValid: true };
    }
    return { date: new Date(), isValid: false };
  };

  const formatToISO = (d: Date): string => {
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const formatDisplay = (valStr: string): string => {
    if (!valStr) return '';
    const { date, isValid } = parseDateTime(valStr);
    if (!isValid) return valStr;
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const [textInput, setTextInput] = useState(() => formatDisplay(value));
  const { date: activeDate } = parseDateTime(value);

  // Calendar View State
  const [viewYear, setViewYear] = useState(activeDate.getFullYear() || new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(activeDate.getMonth() || new Date().getMonth());
  const [selectedHour, setSelectedHour] = useState(activeDate.getHours() || 17);
  const [selectedMinute, setSelectedMinute] = useState(activeDate.getMinutes() || 0);

  // Sync external value to local state
  useEffect(() => {
    setTextInput(formatDisplay(value));
    const { date, isValid } = parseDateTime(value);
    if (isValid) {
      setViewYear(date.getFullYear());
      setViewMonth(date.getMonth());
      setSelectedHour(date.getHours());
      setSelectedMinute(date.getMinutes());
    }
  }, [value]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle direct manual typing
  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const typed = e.target.value;
    setTextInput(typed);

    // Try parsing flexible formats:
    // 1. DD/MM/YYYY HH:mm
    // 2. YYYY-MM-DD HH:mm or YYYY-MM-DDTHH:mm
    // 3. DD-MM-YYYY HH:mm
    const ddmmyyyyMatch = typed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:\s+(\d{1,2}):(\d{1,2}))?$/);
    if (ddmmyyyyMatch) {
      const day = parseInt(ddmmyyyyMatch[1], 10);
      const month = parseInt(ddmmyyyyMatch[2], 10) - 1;
      const year = parseInt(ddmmyyyyMatch[3], 10);
      const hour = ddmmyyyyMatch[4] ? parseInt(ddmmyyyyMatch[4], 10) : 17;
      const min = ddmmyyyyMatch[5] ? parseInt(ddmmyyyyMatch[5], 10) : 0;
      const newD = new Date(year, month, day, hour, min);
      if (!isNaN(newD.getTime())) {
        onChange(formatToISO(newD));
        return;
      }
    }

    const yyyymmddMatch = typed.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[\sT]+(\d{1,2}):(\d{1,2}))?$/);
    if (yyyymmddMatch) {
      const year = parseInt(yyyymmddMatch[1], 10);
      const month = parseInt(yyyymmddMatch[2], 10) - 1;
      const day = parseInt(yyyymmddMatch[3], 10);
      const hour = yyyymmddMatch[4] ? parseInt(yyyymmddMatch[4], 10) : 17;
      const min = yyyymmddMatch[5] ? parseInt(yyyymmddMatch[5], 10) : 0;
      const newD = new Date(year, month, day, hour, min);
      if (!isNaN(newD.getTime())) {
        onChange(formatToISO(newD));
        return;
      }
    }
  };

  // Calendar Days Calculation
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();

  const handleSelectDay = (day: number) => {
    const newDate = new Date(viewYear, viewMonth, day, selectedHour, selectedMinute);
    onChange(formatToISO(newDate));
  };

  const handleTimeChange = (hour: number, minute: number) => {
    setSelectedHour(hour);
    setSelectedMinute(minute);
    const { date } = parseDateTime(value);
    date.setFullYear(viewYear, viewMonth);
    date.setHours(hour, minute, 0, 0);
    onChange(formatToISO(date));
  };

  const handleQuickPreset = (daysToAdd: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysToAdd);
    d.setHours(17, 0, 0, 0); // Default deadline hour 17:00
    onChange(formatToISO(d));
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="font-bold text-gray-300 flex items-center gap-1 mb-1 text-xs">
          <span>{label}</span>
          {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {/* Input Field with Picker Trigger Button */}
      <div className="relative flex items-center">
        <input
          type="text"
          value={textInput}
          onChange={handleTextChange}
          placeholder={placeholder}
          readOnly={readOnly}
          disabled={disabled}
          className={`input-field text-xs pr-10 font-mono tracking-tight ${
            readOnly ? 'opacity-80 bg-[#14141a] cursor-not-allowed text-amber-300' : 'bg-[#181820]'
          }`}
        />

        {!readOnly && !disabled && (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="absolute right-2.5 p-1 rounded-lg hover:bg-[#282836] text-gray-400 hover:text-red-400 transition-colors"
            title="Buka Kalender & Pilihan Jam"
          >
            <CalendarIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Interactive DateTime Dropdown Popup */}
      {isOpen && !readOnly && !disabled && (
        <div className="absolute top-full left-0 mt-2 z-50 w-80 sm:w-96 bg-[#181820] border border-[#38384a] rounded-2xl p-4 shadow-2xl space-y-3.5 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
          {/* Header Month & Year Navigation */}
          <div className="flex items-center justify-between border-b border-[#282836] pb-2.5">
            <div className="flex items-center gap-2">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(parseInt(e.target.value, 10))}
                className="bg-[#14141a] border border-[#282836] rounded-lg px-2 py-1 text-xs font-bold text-white focus:outline-none focus:border-red-500"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={idx} value={idx}>{name}</option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(parseInt(e.target.value, 10))}
                className="bg-[#14141a] border border-[#282836] rounded-lg px-2 py-1 text-xs font-bold text-white focus:outline-none focus:border-red-500 font-mono"
              >
                {Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - 1 + i).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (viewMonth === 0) {
                    setViewMonth(11);
                    setViewYear(viewYear - 1);
                  } else {
                    setViewMonth(viewMonth - 1);
                  }
                }}
                className="p-1 rounded-lg hover:bg-[#282836] text-gray-400 hover:text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (viewMonth === 11) {
                    setViewMonth(0);
                    setViewYear(viewYear + 1);
                  } else {
                    setViewMonth(viewMonth + 1);
                  }
                }}
                className="p-1 rounded-lg hover:bg-[#282836] text-gray-400 hover:text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Presets Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[10px]">
            <span className="text-gray-500 flex-shrink-0">Preset:</span>
            <button
              type="button"
              onClick={() => handleQuickPreset(0)}
              className="px-2 py-0.5 rounded bg-[#242432] hover:bg-red-600 hover:text-white text-gray-300 whitespace-nowrap transition-colors"
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset(1)}
              className="px-2 py-0.5 rounded bg-[#242432] hover:bg-red-600 hover:text-white text-gray-300 whitespace-nowrap transition-colors"
            >
              Besok (H+1)
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset(3)}
              className="px-2 py-0.5 rounded bg-[#242432] hover:bg-red-600 hover:text-white text-gray-300 whitespace-nowrap transition-colors"
            >
              +3 Hari
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset(7)}
              className="px-2 py-0.5 rounded bg-[#242432] hover:bg-red-600 hover:text-white text-gray-300 whitespace-nowrap transition-colors"
            >
              +7 Hari
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset(10)}
              className="px-2 py-0.5 rounded bg-[#242432] hover:bg-red-600 hover:text-white text-gray-300 whitespace-nowrap transition-colors"
            >
              +10 Hari
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="space-y-1">
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-400">
              {DAY_NAMES.map((d, idx) => (
                <div key={idx} className={idx === 0 ? 'text-red-400' : ''}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-xs">
              {Array.from({ length: firstDayIndex }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-7" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const isSelected =
                  activeDate.getDate() === dayNum &&
                  activeDate.getMonth() === viewMonth &&
                  activeDate.getFullYear() === viewYear;

                const isToday =
                  new Date().getDate() === dayNum &&
                  new Date().getMonth() === viewMonth &&
                  new Date().getFullYear() === viewYear;

                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => handleSelectDay(dayNum)}
                    className={`h-7 rounded-lg font-medium text-xs flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/30'
                        : isToday
                        ? 'border border-red-500/50 text-red-400 hover:bg-[#282836]'
                        : 'text-gray-300 hover:bg-[#282836] hover:text-white'
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Selector Section (Hour & Minute) */}
          <div className="pt-2.5 border-t border-[#282836] flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-gray-300 font-bold">
              <Clock className="w-3.5 h-3.5 text-red-400" />
              <span>Jam &amp; Menit:</span>
            </div>

            <div className="flex items-center gap-1.5 font-mono">
              <select
                value={selectedHour}
                onChange={(e) => handleTimeChange(parseInt(e.target.value, 10), selectedMinute)}
                className="bg-[#14141a] border border-[#282836] rounded-lg px-2 py-1 text-xs font-bold text-white focus:outline-none focus:border-red-500"
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>{i.toString().padStart(2, '0')}</option>
                ))}
              </select>

              <span className="text-gray-400 font-bold">:</span>

              <select
                value={selectedMinute}
                onChange={(e) => handleTimeChange(selectedHour, parseInt(e.target.value, 10))}
                className="bg-[#14141a] border border-[#282836] rounded-lg px-2 py-1 text-xs font-bold text-white focus:outline-none focus:border-red-500"
              >
                {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => (
                  <option key={m} value={m}>{m.toString().padStart(2, '0')}</option>
                ))}
              </select>

              <span className="text-gray-400 text-[10px]">WIB</span>
            </div>
          </div>

          {/* Bottom Confirmation Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-[#282836]">
            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>{formatDisplay(value) || 'Pilih tanggal & jam'}</span>
            </span>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="btn-primary text-xs py-1 px-4 bg-red-600 hover:bg-red-700 font-bold"
            >
              Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
