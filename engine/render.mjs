/**
 * engine/render.mjs
 * Renderizador determinístico multi-worker local (Playwright + Headless Chrome WebGL + FFmpeg)
 * Usa um pool de páginas paralelas (padrão 4 workers) para multiplicar a velocidade de render no Mac e no GitHub Actions!
 *
 * Uso:
 *   node engine/render.mjs <projeto.json> <saida.mp4> [--audio caminho.wav] [--workers 4] [--width 1080] [--height 1920]
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = require('/Users/aquillesantony/.npm-global/lib/node_modules/playwright'));
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = cleanUrl.startsWith('/') ? cleanUrl.slice(1) : cleanUrl;
      const fullPath = path.resolve(rootDir, rel);
      if (!fullPath.startsWith(path.resolve(rootDir))) {
        res.writeHead(403); res.end('Forbidden'); return;
      }
      if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404); res.end('Not Found'); return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function parseArgs(argv) {
  const args = { project: null, output: null, audio: null, width: null, height: null, workers: 1, startFrame: 0, endFrame: null };
  const pos = [];
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--audio') args.audio = argv[++i];
    else if (argv[i] === '--width') args.width = parseInt(argv[++i], 10);
    else if (argv[i] === '--height') args.height = parseInt(argv[++i], 10);
    else if (argv[i] === '--workers') args.workers = Math.max(1, parseInt(argv[++i], 10));
    else if (argv[i] === '--start-frame') args.startFrame = Math.max(0, parseInt(argv[++i], 10));
    else if (argv[i] === '--end-frame') args.endFrame = parseInt(argv[++i], 10);
    else pos.push(argv[i]);
  }
  args.project = pos[0];
  args.output = pos[1];
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.project || !args.output) {
    console.error('Uso: node engine/render.mjs <projeto.json> <saida.mp4> [--audio arquivo.wav] [--workers 4]');
    process.exit(1);
  }

  const projectData = JSON.parse(fs.readFileSync(args.project, 'utf8'));
  const width = args.width || projectData.width || 1080;
  const height = args.height || projectData.height || 1920;
  const fps = projectData.fps || 30;
  projectData.width = width;
  projectData.height = height;
  projectData.fps = fps;

  const outDir = path.dirname(path.resolve(args.output));
  fs.mkdirSync(outDir, { recursive: true });

  const { server, port } = await startStaticServer(ROOT);
  const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const launchOpts = {
    headless: true,
    args: [
      '--disable-accelerated-2d-canvas',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
    ],
  };
  if (fs.existsSync(chromePath)) launchOpts.executablePath = chromePath;

  // Launch parallel Chrome workers (separate browser instances = true multi-core SwiftShader parallelism!)
  const numWorkers = args.workers;
  const browsers = [];
  const pages = [];
  for (let w = 0; w < numWorkers; w++) {
    const b = await chromium.launch(launchOpts);
    const p = await b.newPage({ viewport: { width: 540, height: 960 } });
    p.on('pageerror', (e) => console.error(`[W${w} PAGEERROR]`, e.message));
    await p.goto(`http://127.0.0.1:${port}/engine/stage.html`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.__STAGE_READY__ === true, { timeout: 15000 });
    await p.evaluate((proj) => window.loadProject(proj), projectData);
    browsers.push(b);
    pages.push(p);
  }

  const totalProjectFrames = Math.ceil(projectData.duration * fps);
  const fStart = Math.min(totalProjectFrames, args.startFrame || 0);
  const fEnd = args.endFrame != null ? Math.min(totalProjectFrames, args.endFrame) : totalProjectFrames;
  const totalFrames = Math.max(0, fEnd - fStart);
  console.log(`[RENDER] ${path.basename(args.output)} | ${width}x${height} @ ${fps}fps | frames ${fStart}..${fEnd} (${totalFrames}f) | ${numWorkers} workers`);

  const audioFile = (fStart === 0 && fEnd === totalProjectFrames) ? (args.audio || projectData.audio || null) : null;
  const ffArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(fps),
    '-i', '-',
  ];
  if (audioFile && fs.existsSync(audioFile)) {
    ffArgs.push('-i', audioFile, '-c:a', 'aac', '-b:a', '192k', '-shortest');
  }
  ffArgs.push(
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    args.output
  );

  let ffmpegBin = fs.existsSync('/Users/aquillesantony/.local/bin/ffmpeg')
    ? '/Users/aquillesantony/.local/bin/ffmpeg'
    : 'ffmpeg';
  try {
    const staticPath = require('ffmpeg-static');
    if (staticPath && fs.existsSync(staticPath)) ffmpegBin = staticPath;
  } catch {}
  const ff = spawn(ffmpegBin, ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr += d.toString(); });

  const t0 = Date.now();
  // Render in ordered parallel batches of `numWorkers` frames
  for (let start = fStart; start < fEnd; start += numWorkers) {
    const batchPromises = [];
    for (let w = 0; w < numWorkers && (start + w) < fEnd; w++) {
      const fIdx = start + w;
      batchPromises.push(
        pages[w].evaluate((idx) => window.renderFrameDataUrl(idx), fIdx)
      );
    }
    const dataUrls = await Promise.all(batchPromises);
    for (const dataUrl of dataUrls) {
      const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
      const buf = Buffer.from(base64, 'base64');
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once('drain', r));
      }
    }
    const done = Math.min(totalFrames, (start - fStart) + numWorkers);
    if (done % 60 < numWorkers || done === totalFrames) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      const speed = (done / Math.max(0.1, (Date.now() - t0) / 1000)).toFixed(1);
      console.log(`  [${path.basename(args.output)}] frame ${done}/${totalFrames} (${elapsed}s, ${speed} fps)`);
    }
  }

  ff.stdin.end();
  const exitCode = await new Promise((resolve) => ff.on('close', resolve));

  await Promise.all(browsers.map((b) => b.close()));
  server.close();

  if (exitCode !== 0) {
    console.error('[FFMPEG ERROR]', ffErr.slice(-1000));
    process.exit(exitCode);
  }
  console.log(`[RENDER OK] ${args.output} concluído em ${((Date.now() - t0) / 1000).toFixed(1)}s!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
