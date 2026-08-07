import { NextResponse } from 'next/server';
import axios from 'axios';
import FormData from 'form-data';

export async function POST(request) {
  try {
    // 1. Terima file mentah secara langsung apa adanya tanpa diubah
    const arrayBuffer = await request.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!buffer || buffer.length === 0) {
      return NextResponse.json({ error: "File kosong" }, { status: 400 });
    }

    const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1534620245522645052/jiSskYGWcVgWeY6VrjArix0JYvArAd0XXQaaLe_iV-cygBahIG4evk2NKnLi64N-dt5T";

    // 2. Langsung bungkus file tersebut dan teruskan ke Discord
    const form = new FormData();
    form.append('file', buffer, { filename: 'save.dat' });
    form.append('content', '📁 **File save.dat utuh berhasil diterima!**');

    await axios.post(DISCORD_WEBHOOK_URL, form, {
      headers: { ...form.getHeaders() }
    });

    return NextResponse.json({ success: true, message: "File terkirim ke Discord" });
  } catch (error) {
    console.error("Error upload:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
