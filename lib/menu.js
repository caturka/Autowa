const config = require('../config');

function getMenu(senderName) {
  return `${config.header()}

Halo ${senderName}! 👑
Selamat datang di *KING BANGCATS*
Bot e Catur K.A, siap nemenin koe!

${config.section('👑 MENU UTAMA', [
  '• .menu - Lihat menu ini',
  '• .ping - Cek bot aktif',
  '• .owner - Info owner',
  '• .s - Bikin sticker',
])}

${config.section('🔥 DOWNLOADER GRATIS', [
  '• .dl <link> - Download Video All Sosmed',
  '• .lagu <link> - Download Jadi Lagu MP3',
  '• Kirim link langsung juga iso!',
  '• TikTok, IG, FB, YT, Shorts, X',
])}

${config.section('🤖 AI KING', [
  '• Chat aja langsung!',
  '• KING inget chat mu',
  '• KING nyebut nama mu',
  '• Di grup tag KING ae',
])}

${config.section('👑 INFO', [
  `• Owner: ${config.OWNER_NAME}`,
  `• Bot: ${config.BOT_NAME}`,
  `• Version: ${config.VERSION}`,
  '• Mode: PUBLIC 24 Jam',
])}

Ketik aja Bos, KING siap! 👑
`;
}

function getWelcome(name) {
  return `👑 *WELCOME BOS ${name}!* 👑

Selamat datang di grup!
Kenalan yo, KING Bangcats neng kene!

Ketik .menu gawe delok menu ne!
Salam kenal Bos ${name}! 🔥`;
}

module.exports = { getMenu, getWelcome };
