module.exports = {
  BOT_NAME: "King Bangcats",
  OWNER_NAME: "Catur K.A",
  OWNER_NUMBER: "62895631966911",
  PAIR_NUMBER: "6288816863236",
  PREFIX: ".",
  MODE: "PUBLIC",
  VERSION: "4.1.0",
  TIMEZONE: "Asia/Jakarta",
  BOT_IMAGE: "https://res.cloudinary.com/dqqyvozdw/image/upload/v1796526851/b5xf8iyzfakfagk3docr.jpg",
  SESSION_FOLDER: "session",
  BOT_PERSONALITY: "auto",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || " ",
  header: () => `╭─━─━─━─━─━─━─━─━─━─━╮\n│  👑 ᴋɪɴɢ ʙᴀɴɢᴄᴀᴛs  👑\n╰─━─━─━─━─━─━─━─━─━─━╯`,
  section: (title, lines) => {
    let out = `┌───〔 ${title} 〕───┐\n`;
    for (const l of lines) out += `│ ${l}\n`;
    out += `└───────────────────┘`;
    return out;
  }
};