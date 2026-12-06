const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const config = require('./config');
const { getAIReply, getMemory, saveMemory } = require('./lib/ai');
const { getMenu, getWelcome } = require('./lib/menu');
const { downloadMedia, isValidUrl } = require('./lib/downloader');

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState(config.SESSION_FOLDER);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' })),
    },
    browser: ["King Bangcats", "Chrome", "4.1.0"],
    markOnlineOnConnect: true,
  });

  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(config.PAIR_NUMBER);
        console.log(`\n========================================`);
        console.log(`👑 KING BANGCATS PAIRING CODE:`);
        console.log(`👉 ${code}`);
        console.log(`Buka WA ${config.PAIR_NUMBER} -> Perangkat Tertaut -> Masukan Kode`);
        console.log(`========================================\n`);
      } catch (e) {
        console.log('Gagal minta pairing code:', e.message);
      }
    }, 3000);
  }

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('Koneksi putus, reconnect...', shouldReconnect);
      if (shouldReconnect) startBot();
    } else if (connection === 'open') {
      console.log('✅ KING BANGCATS ONLINE! 👑');
      console.log(`Bot: ${config.BOT_NAME} | Owner: ${config.OWNER_NAME}`);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0];
      if (!m.message || m.key.fromMe) return;
      const from = m.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      const sender = isGroup ? m.key.participant : from;
      const senderNumber = sender.split('@')[0];
      const senderName = m.pushName || 'Kak';
      const text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || '';
      if (!text) return;
      console.log(`[CHAT] ${senderName} (${senderNumber}): ${text}`);

      const isOwner = senderNumber === config.OWNER_NUMBER;
      const lower = text.toLowerCase().trim();

      // === MENU ===
      if (lower === '.menu' || lower === 'menu' || lower === '.help') {
        await sock.sendMessage(from, { image: { url: config.BOT_IMAGE }, caption: getMenu(senderName) }, { quoted: m });
        return;
      }
      if (lower === '.ping' || lower === 'ping') {
        await sock.sendMessage(from, { text: `👑 *KING BANGCATS* aktif Bos ${senderName}!\nVersion: ${config.VERSION}` }, { quoted: m });
        return;
      }
      if (lower === '.owner' || lower === 'owner') {
        await sock.sendMessage(from, { text: `👑 *OWNER KING BANGCATS*\n\nNama: ${config.OWNER_NAME}\nNomor: wa.me/${config.OWNER_NUMBER}\n\nChat ae langsung Bos, orang e baik!` }, { quoted: m });
        return;
      }

      // === DOWNLOADER VIDEO ALL SOSMED ===
      if (lower.startsWith('.dl') || lower.startsWith('.download') || isValidUrl(text)) {
        let url = text.replace('.dl','').replace('.download','').trim().split(' ')[0];
        if (!isValidUrl(url)) {
          await sock.sendMessage(from, { text: `Cara pakek e Bos ${senderName}:\n\n• .dl <link>\nContoh: .dl https://vt.tiktok.com/xxx\n\nIso gawe:\nTikTok, IG Reels, FB, YouTube, Shorts, Twitter` }, { quoted: m });
          return;
        }
        await sock.sendMessage(from, { text: `Siap Bos ${senderName}! KING lagi download... tunggu 10-30 detik ya 👑🔥` }, { quoted: m });
        try {
          const file = await downloadMedia(url, 'video');
          await sock.sendMessage(from, { video: { url: file }, caption: `Nih Bos ${senderName}! 👑\nBerhasil di download!\n\nBy King Bangcats` }, { quoted: m });
          if (fs.existsSync(file)) fs.unlinkSync(file);
        } catch (e) {
          await sock.sendMessage(from, { text: `Gagal Bos ${senderName}, link e private / kehapus paling. Coba link liane ya!` }, { quoted: m });
        }
        return;
      }

      // === DOWNLOADER LAGU MP3 ===
      if (lower.startsWith('.lagu') || lower.startsWith('.mp3') || lower.startsWith('.music')) {
        let url = text.replace('.lagu','').replace('.mp3','').replace('.music','').trim().split(' ')[0];
        if (!url || !url.includes('http')) {
          await sock.sendMessage(from, { text: `Cara pakek e Bos ${senderName}:\n\n.lagu <link youtube / tiktok>\nContoh: .lagu https://youtu.be/xxx` }, { quoted: m });
          return;
        }
        await sock.sendMessage(from, { text: `Siap Bos ${senderName}! KING lagi convert jadi lagu... 👑🎵` }, { quoted: m });
        try {
          const file = await downloadMedia(url, 'mp3');
          await sock.sendMessage(from, { audio: { url: file }, mimetype: 'audio/mp4', caption: `Nih lagu ne Bos ${senderName}! 🎵👑` }, { quoted: m });
          if (fs.existsSync(file)) fs.unlinkSync(file);
        } catch (e) {
          await sock.sendMessage(from, { text: `Gagal Bos ${senderName}, coba link YouTube / TikTok liane ya!` }, { quoted: m });
        }
        return;
      }

      // === STICKER INFO ===
      if (lower === '.s' || lower.startsWith('.sticker')) {
        await sock.sendMessage(from, { text: 'Kirim foto + caption .s ya Bos, biar KING jadikan sticker!' }, { quoted: m });
        return;
      }

      // === AUTO AI ===
      if (isGroup) {
        const mentioned = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.includes(sock.user.id) || lower.includes('king') || lower.includes('bangcats');
        const isReplyToBot = m.message.extendedTextMessage?.contextInfo?.participant === sock.user.id;
        if (!mentioned && !isReplyToBot) return;
      }

      const memory = getMemory(senderNumber);
      const reply = await getAIReply(text, senderName, senderNumber, memory, isOwner);
      saveMemory(senderNumber, text, reply);
      await sock.sendMessage(from, { text: reply }, { quoted: m });

    } catch (err) {
      console.log('Error messages.upsert:', err.message);
    }
  });

  sock.ev.on('group-participants.update', async ({ id, participants, action }) => {
    try {
      if (action === 'add') {
        for (const p of participants) {
          const name = p.split('@')[0];
          await sock.sendMessage(id, { image: { url: config.BOT_IMAGE }, caption: getWelcome(name) });
        }
      }
    } catch (e) {}
  });
}

startBot();