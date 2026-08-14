import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { query } from '@/lib/db';

const DATA_DIR = path.join(process.cwd(), 'data');
const CHAT_FILE = path.join(DATA_DIR, 'chat_history.json');

// Ensure data folder and file exist
function getLocalChatData() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(CHAT_FILE)) {
      fs.writeFileSync(CHAT_FILE, JSON.stringify({ rooms: [], messages: [] }, null, 2));
    }
    const raw = fs.readFileSync(CHAT_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return { rooms: [], messages: [] };
  }
}

function saveLocalChatData(data: any) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(CHAT_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error saving local chat data:', e);
  }
}

// GET /api/chat?roomId=xxx
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const roomId = searchParams.get('roomId');

  // 1. Try fetching from Postgres DB if available
  try {
    if (roomId) {
      const res = await query(
        'SELECT * FROM project_chat_messages WHERE room_id = $1 ORDER BY created_at ASC',
        [roomId]
      );
      if (res && res.rows && res.rows.length > 0) {
        return NextResponse.json({ success: true, messages: res.rows, source: 'postgres' });
      }
    }
  } catch (dbErr) {
    // Fallback to local file store
  }

  // 2. Fallback to server persistent JSON database
  const localData = getLocalChatData();
  const messages = roomId
    ? localData.messages.filter((m: any) => m.roomId === roomId)
    : localData.messages;

  return NextResponse.json({
    success: true,
    messages,
    rooms: localData.rooms,
    source: 'server_database',
  });
}

// POST /api/chat -> Save new message permanently to DB
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { roomId, senderName, senderRole, text, attachmentUrl, attachmentName, invoiceNumber, customerName } = body;

    if (!roomId || !text) {
      return NextResponse.json({ error: 'Room ID dan pesan tidak boleh kosong' }, { status: 400 });
    }

    const timestamp = new Date().toLocaleString('id-ID');
    const newMsg = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      roomId,
      senderName: senderName || 'User',
      senderRole: senderRole || 'Staff',
      text,
      timestamp,
      attachmentUrl: attachmentUrl || null,
      attachmentName: attachmentName || null,
      createdAt: new Date().toISOString(),
    };

    // 1. Try inserting to Postgres DB
    try {
      await query(
        `CREATE TABLE IF NOT EXISTS project_chat_messages (
          id VARCHAR(100) PRIMARY KEY,
          room_id VARCHAR(100),
          sender_name VARCHAR(150),
          sender_role VARCHAR(100),
          text TEXT,
          timestamp VARCHAR(100),
          attachment_url TEXT,
          attachment_name VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
      );

      await query(
        `INSERT INTO project_chat_messages (id, room_id, sender_name, sender_role, text, timestamp, attachment_url, attachment_name)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          newMsg.id,
          newMsg.roomId,
          newMsg.senderName,
          newMsg.senderRole,
          newMsg.text,
          newMsg.timestamp,
          newMsg.attachmentUrl,
          newMsg.attachmentName,
        ]
      );
    } catch (dbErr) {
      // Postgres offline, handled by server persistent file DB below
    }

    // 2. Persist to Server Database
    const localData = getLocalChatData();
    localData.messages.push(newMsg);

    // Update room metadata
    const roomIndex = localData.rooms.findIndex((r: any) => r.id === roomId);
    if (roomIndex >= 0) {
      localData.rooms[roomIndex].lastMessageAt = timestamp;
    } else if (invoiceNumber) {
      localData.rooms.push({
        id: roomId,
        invoiceNumber,
        customerName: customerName || 'Pelanggan',
        status: 'active',
        createdAt: timestamp,
        lastMessageAt: timestamp,
      });
    }

    saveLocalChatData(localData);

    return NextResponse.json({
      success: true,
      message: newMsg,
      status: 'saved_to_database',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
