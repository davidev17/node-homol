import 'dotenv/config';

import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

const PORT = process.env.PORT || 3000;
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.resolve('./uploads');

const IMAGE_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.svg',
  '.bmp',
  '.tiff',
  '.avif'
]);

// Serve images
app.use('/uploads', express.static(UPLOADS_DIR));


// API: list images
app.get('/api/images', (req, res) => {

  try {

    if (!fs.existsSync(UPLOADS_DIR)) {
      return res.json({
        mounted: false,
        dir: UPLOADS_DIR,
        images: []
      });
    }

    const files = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true })
      .filter(f => f.isFile() && IMAGE_EXTS.has(path.extname(f.name).toLowerCase()))
      .map(f => {

        const stats = fs.statSync(path.join(UPLOADS_DIR, f.name));

        return {
          name: f.name,
          size: stats.size,
          modified: stats.mtime.toISOString(),
          url: `/uploads/${encodeURIComponent(f.name)}`
        };

      })
      .sort((a, b) => new Date(b.modified) - new Date(a.modified));

    res.json({
      mounted: true,
      dir: UPLOADS_DIR,
      count: files.length,
      images: files
    });

  } catch (err) {

    res.status(500).json({ error: err.message });

  }

});


// API: health
app.get('/api/health', (req, res) => {

  const mounted = fs.existsSync(UPLOADS_DIR);

  res.json({
    ok: true,
    node: process.version,
    pid: process.pid,
    uptime: process.uptime(),
    dir: UPLOADS_DIR,
    mounted,
    timestamp: new Date().toISOString()
  });

});


// Frontend
app.get('/', (req, res) => res.send(html()));


app.listen(PORT, '0.0.0.0' , () => {

  console.log('\n🖼️  Image Viewer iniciado');
  console.log(`🌐 URL        → http://localhost:${PORT}`);
  console.log(`📂 Upload dir → ${UPLOADS_DIR}`);
  console.log(`⚙️  Node      → ${process.version}`);
  console.log(`🧩 PID       → ${process.pid}\n`);

  if (!fs.existsSync(UPLOADS_DIR)) {

    console.warn(
      `⚠️  Diretório "${UPLOADS_DIR}" não encontrado.`
    );

  }

});


// HTML
function html() {
  return `
  <html>
  <body style="font-family:Arial">

  <h2>Image Viewer</h2>

  <div id="status"></div>

  <div id="gallery"></div>

<script>

async function load(){

const health = await fetch('/api/health').then(r=>r.json())
const images = await fetch('/api/images').then(r=>r.json())

document.getElementById('status').innerHTML =
"PID: "+health.pid+" | Node: "+health.node

document.getElementById('gallery').innerHTML =
images.images.map(i=>\`
<div style="margin:20px">
<img src="\${i.url}" width="200"/>
<br/>
\${i.name}
</div>
\`).join('')

}

load()

</script>

</body>
</html>
`
}