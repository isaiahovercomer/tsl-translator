// vision.js — MediaPipe Holistic：鏡頭即時抓骨架、影片檔逐格抽骨架（影片本身不保存）
import { fromLandmarks, FPS } from './core.js';

const VER = '0.10.21';
const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
const MODEL = 'https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/latest/holistic_landmarker.task';

export const VISION_FILES = [`${CDN}/vision_bundle.mjs`, ...['vision_wasm_internal.js', 'vision_wasm_internal.wasm', 'vision_wasm_nosimd_internal.js', 'vision_wasm_nosimd_internal.wasm'].map(f => `${CDN}/wasm/${f}`), MODEL];

async function create(delegate) {
  const { FilesetResolver, HolisticLandmarker } = await import(`${CDN}/vision_bundle.mjs`);
  const fs = await FilesetResolver.forVisionTasks(`${CDN}/wasm`);
  return HolisticLandmarker.createFromOptions(fs, {
    baseOptions: { modelAssetPath: MODEL, delegate },
    runningMode: 'VIDEO',
    minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5,
    minHandLandmarksConfidence: 0.4, minFaceDetectionConfidence: 0.4,
  });
}
// 每個用途各一個實例（VIDEO 模式的時間戳必須遞增）
export async function getLandmarker() {
  try { return await create('GPU'); } catch (e) { console.warn('GPU 失敗，改用 CPU', e); return create('CPU'); }
}
// 先在背景載入模型（使用說明、按開始時就開始下載），鏡頭打開時直接拿來用
let pre = null;
export function preloadLandmarker() { if (!pre) pre = getLandmarker().catch(e => { pre = null; throw e; }); pre.catch(() => {}); return pre; }
function takeLandmarker() { const p = pre; pre = null; return p || getLandmarker(); }

export function toFrame(r) {
  const pose = r.poseLandmarks && r.poseLandmarks[0];
  if (!pose) return null;
  return fromLandmarks(pose, r.leftHandLandmarks && r.leftHandLandmarks[0],
    r.rightHandLandmarks && r.rightHandLandmarks[0], r.faceLandmarks && r.faceLandmarks[0]);
}

// 鏡頭：每 1/15 秒取一格，回呼 (frame, rawResult)
export class Camera {
  constructor(video, onFrame) { this.video = video; this.onFrame = onFrame; this.running = false; }
  async start(facing = 'user', size = { width: 960, height: 720 }) {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: size.width }, height: { ideal: size.height } }, audio: false });
    return this.startStream(stream);
  }
  // 擷取其他分頁（例如正在播的 YouTube）：getDisplayMedia 必須在按鈕點擊裡呼叫
  static async pickTab() {
    return navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false, preferCurrentTab: false, selfBrowserSurface: 'exclude', surfaceSwitching: 'include' });
  }
  async startStream(stream) {
    this.stream = stream;
    stream.getVideoTracks()[0].addEventListener('ended', () => this.onEnded && this.onEnded());
    // 先讓畫面出來（手機上模型要下載十幾 MB，不要讓人以為鏡頭沒開）
    this.video.srcObject = this.stream; this.video.muted = true; this.video.playsInline = true;
    try { await this.video.play(); } catch {}
    if (!this.lm) {
      try { this.lm = await takeLandmarker(); }
      catch (e) { const err = new Error('手勢辨識模型載入失敗（網路太慢或瀏覽器不支援）：' + (e.message || e)); err.code = 'MODEL'; throw err; }
    }
    this.running = true; this.last = 0; this.lastTs = 0;
    // stats：實際每秒幾格（fps）、每格偵測花幾毫秒（ms）——掉到 10 格以下辨識就會變差
    this.stats = { fps: 0, ms: 0 }; let n = 0, t0 = performance.now();
    const step = () => {
      if (!this.running) return;
      const now = performance.now(), gap = 1000 / FPS;
      if (now - this.last >= gap - 4 && this.video.readyState >= 2) {   // 少 4ms 容許：畫面更新 60Hz 時才不會變成每 5 次才取一次（12 格/秒）
        this.last = now - Math.min((now - this.last) % gap, 8);
        const ts = Math.max(this.lastTs + 1, Math.round(now)); this.lastTs = ts;
        const a = performance.now();
        try { const r = this.lm.detectForVideo(this.video, ts); this.stats.ms = this.stats.ms * 0.8 + (performance.now() - a) * 0.2; this.onFrame(toFrame(r), r); } catch (e) { console.warn(e); }
        n++; if (now - t0 >= 2000) { this.stats.fps = n * 1000 / (now - t0); n = 0; t0 = now; if (this.onStats) this.onStats(this.stats); }
      }
      this.raf = requestAnimationFrame(step);
    };
    step();
  }
  stop() {
    this.running = false; cancelAnimationFrame(this.raf);
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    this.video.srcObject = null;
  }
}

// 影片檔 → 骨架影格（每秒 15 格）。onProgress(0~1)。回傳 { frames, duration }
export async function extractFromFile(file, onProgress = () => {}, signal) {
  const lm = await getLandmarker();
  const url = URL.createObjectURL(file);
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  try {
    await new Promise((ok, bad) => { v.onloadedmetadata = ok; v.onerror = () => bad(new Error('無法讀取這個影片格式')); });
    const dur = v.duration; const n = Math.floor(dur * FPS); const frames = [];
    let empty = null;
    for (let i = 0; i < n; i++) {
      if (signal && signal.aborted) throw new Error('已取消');
      v.currentTime = i / FPS;
      await new Promise(ok => { v.onseeked = ok; });
      const r = lm.detectForVideo(v, Math.round(i * 1000 / FPS) + 1);
      const f = toFrame(r);
      frames.push(f || empty || (empty = new Float32Array(82 * 3).fill(NaN)));
      if (i % 5 === 0) onProgress(i / n);
    }
    onProgress(1);
    return { frames, duration: dur, aspect: v.videoWidth && v.videoHeight ? +(v.videoWidth / v.videoHeight).toFixed(3) : undefined };
  } finally {
    v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url);   // 影片不留
    lm.close && lm.close();
  }
}

// 在影片上疊骨架（鏡頭預覽用）
export function drawOverlay(ctx, r, mirror) {
  const W = ctx.canvas.width, H = ctx.canvas.height; ctx.clearRect(0, 0, W, H);
  if (!r) return;
  const X = p => (mirror ? 1 - p.x : p.x) * W, Y = p => p.y * H;
  const dot = (p, c, s) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(p), Y(p), s, 0, 7); ctx.fill(); };
  const pose = r.poseLandmarks && r.poseLandmarks[0];
  if (pose) {
    ctx.strokeStyle = 'rgba(196,147,86,.9)'; ctx.lineWidth = 3;
    for (const [a, b] of [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24]]) {
      ctx.beginPath(); ctx.moveTo(X(pose[a]), Y(pose[a])); ctx.lineTo(X(pose[b]), Y(pose[b])); ctx.stroke();
    }
  }
  for (const [hand, c] of [[r.leftHandLandmarks && r.leftHandLandmarks[0], '#4FC3F7'], [r.rightHandLandmarks && r.rightHandLandmarks[0], '#FF8A65']]) {
    if (!hand) continue;
    ctx.strokeStyle = c; ctx.lineWidth = 2;
    for (const ch of [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]]) {
      ctx.beginPath(); ch.forEach((j, k) => k ? ctx.lineTo(X(hand[j]), Y(hand[j])) : ctx.moveTo(X(hand[j]), Y(hand[j]))); ctx.stroke();
    }
    hand.forEach(p => dot(p, c, 2.5));
  }
}
