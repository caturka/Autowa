const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

function downloadMedia(url, type = 'video') {
  return new Promise((resolve, reject) => {
    const id = Date.now().toString();
    const outDir = path.join(__dirname, '../downloads');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `${id}.%(ext)s`);
    let cmd = '';
    if (type === 'mp3' || type === 'lagu' || type === 'music' || type === 'audio') {
      cmd = `yt-dlp -x --audio-format mp3 --audio-quality 0 -o "${outPath}" "${url}"`;
    } else {
      cmd = `yt-dlp -f "mp4/best" -o "${outPath}" "${url}"`;
    }
    exec(cmd, { timeout: 120000 }, (err) => {
      if (err) return reject(new Error('Gagal download Bos, link e mungkin private / salah!'));
      const files = fs.readdirSync(outDir).filter(f => f.startsWith(id));
      if (files.length === 0) return reject(new Error('File gak ketemu!'));
      resolve(path.join(outDir, files[0]));
    });
  });
}

function isValidUrl(text) {
  return text.includes('http') && (
    text.includes('tiktok.com') ||
    text.includes('instagram.com') ||
    text.includes('facebook.com') ||
    text.includes('fb.watch') ||
    text.includes('youtube.com') ||
    text.includes('youtu.be') ||
    text.includes('twitter.com') ||
    text.includes('x.com') ||
    text.includes('capcut.com')
  );
}

module.exports = { downloadMedia, isValidUrl };
