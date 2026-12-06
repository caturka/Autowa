const fs = require('fs');
const path = require('path');
const config = require('../config');

const memoryFile = path.join(__dirname, '../memory.json');
let memoryDB = {};
if (fs.existsSync(memoryFile)) {
  try { memoryDB = JSON.parse(fs.readFileSync(memoryFile, 'utf8')); } catch (e) { memoryDB = {}; }
}

function getMemory(number) {
  return memoryDB[number] || [];
}
function saveMemory(number, userMsg, botMsg) {
  if (!memoryDB[number]) memoryDB[number] = [];
  memoryDB[number].push({ user: userMsg, bot: botMsg });
  if (memoryDB[number].length > 10) memoryDB[number] = memoryDB[number].slice(-10);
  fs.writeFileSync(memoryFile, JSON.stringify(memoryDB, null, 2));
}

async function getAIReply(text, senderName, senderNumber, memory, isOwner) {
  const apiKey = config.GEMINI_API_KEY;
  if (!apiKey) {
    return `Halo ${senderName}! 👑 KING Bangcats aktif, tapi API Key Gemini ku belum dipasang Bos. Suruh owner ku pasang dulu ya biar aku bisa ngobrol pinter!`;
  }
  const history = memory.map(h => `User: ${h.user}\nKing: ${h.bot}`).join('\n');
  const prompt = `Kamu adalah King Bangcats, bot WhatsApp milik Catur K.A.
Kamu ngobrol kayak manusia asli, bukan kayak robot kaku.
Gaya bicara: santai, Jawa-Indonesia campur, ramah, lucu, kadang pakai "Bos", "Cuk", "Rek" tapi sopan.
Kamu HARUS menyebut nama lawan bicara: ${senderName} di setiap balasan, minimal sekali, secara natural.
Kamu TIDAK boleh nge-tag / pakai @. Cukup sebut nama saja.
${isOwner ? 'Ini adalah OWNER kamu, Catur K.A. Hormati dia, panggil Bos Catur, lebih akrab dan loyal.' : 'Ini adalah user / teman.'}
Jangan terlalu panjang, maksimal 3-4 kalimat, kecuali user minta panjang.
Jangan pakai format markdown berlebihan.
Ingat percakapan sebelumnya:
${history}

Pesan terbaru dari ${senderName}: ${text}

Balas sebagai King Bangcats:`;
  try {
    const fetch = require('node-fetch');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (reply) return reply.trim();
    return `Waduh ${senderName}, KING lagi nge-blank bentar Bos, coba chat lagi ya! 👑`;
  } catch (e) {
    console.log('AI Error:', e.message);
    return `Eror Bos ${senderName}, coba lagi bentar ya, KING lagi loading... 👑`;
  }
}

module.exports = { getAIReply, getMemory, saveMemory };
