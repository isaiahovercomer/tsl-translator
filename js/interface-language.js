import { preferredLanguage, setLanguage } from './language.js';
import { EN } from './translations.js';
import { PATTERNS } from './translation-patterns.js';
const patterns = PATTERNS.map(([parts, result]) => ({ regex: new RegExp('^' + parts.map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]*?)') + '$'), result }));

let storage;
try { storage = window.localStorage; } catch {}
let lang = preferredLanguage(storage, navigator.languages, navigator.language);
const originals = new WeakMap();
// These regions contain signed words, speech, or user-provided data, not UI copy.
const content = '#wordList, #sampleList, #speechText, #speechChips, #signChips, #signSentence, #signLog, #f2fHear, #f2fSign, #transcript, #wordTitle, #colWord';
const attrs = ['title', 'aria-label', 'placeholder'];
const normal = s => s.replace(/\s+/g, ' ').trim();
function translate(value, parent) {
  const key = normal(value);
  let en = EN[key];
  const id = parent?.id;
  if (!en && id === 'toast') {
    const prefix = Object.keys(EN).filter(k => k.length >= 4 && /[：:]$/.test(k) && key.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    if (prefix) en = EN[prefix].trimEnd() + ' ' + key.slice(prefix.length).trimStart();
  }
  if (id === 'speechText' || parent?.parentElement?.id === 'speechText') en = EN[key];
  if (id === 'avatarStatus') en = key.replace(/^語料庫：(\d+) 個詞、(\d+) 筆樣本$/, 'Corpus: $1 words, $2 samples');
  if (id === 'corpusStats') en = key.replace(/^(\d+) 個詞、(\d+) 筆樣本（共用 (\d+)、本機 (\d+)）・一般生活用語 (\d+) 詞、召會生活用語 (\d+) 詞$/, '$1 words, $2 samples ($3 shared, $4 local) · $5 everyday words, $6 church life words');
  if (id === 'btnMoreWords') en = key.replace(/^顯示更多（還有 (\d+) 個詞）$/, 'Show more ($1 words remaining)');
  if (id === 'verInfo') en = key.replace(/^版本 /, 'Version ');
  if (id === 'verFoot' || id === 'f2fVer') en = key.replace(/^主恢復台灣手語對話翻譯 v(\S+)（(.*)）$/, 'Taiwan Sign Language Conversation v$1 ($2)');
  if (id === 'colProg') {
    const match = key.match(/^(.*?)・第 (\d+)／(\d+) 個(?:（大家已錄 (\d+) 次、(\d+) 人）)?$/);
    if (match) en = `${EN[match[1]] || match[1]} · ${match[2]}/${match[3]}` + (match[4] ? ` (${match[4]} recordings from ${match[5]} people)` : '');
  }
  if (parent?.matches('#wordList .muted')) en = key.replace(/^(⛪ )?(\d+) 筆$/, (_, icon = '', count) => `${icon}${count} samples`);
  if (id === 'colPending') {
    const match = key.match(/^這支手機已經錄了 (\d+) 次(?:，還有 (\d+) 次沒上傳|，都上傳了)(.*)$/);
    if (match) en = `${match[1]} recordings on this phone; ${match[2] ? match[2] + ' waiting to upload' : 'all uploaded'}.` + (match[3] ? ' Upload is unavailable; use Download backup to save the data.' : '');
  }
  if (id === 'permCam' || id === 'permMic') {
    const status = { '尚未允許': 'not granted', '尚未確認': 'not checked', '✅ 已允許': '✅ allowed', '❌ 被拒絕': '❌ denied', '⚠️ 不支援': '⚠️ unsupported', '⚠️ 無法使用': '⚠️ unavailable' };
    const value = key.split('：')[1];
    if (status[value]) en = (id === 'permCam' ? '📷 Camera: ' : '🎤 Microphone: ') + status[value];
  }
  if (id === 'engInfo') en = key.replace('手語辨識方式：', 'Sign recognition: ').replace('辨識模型（開鏡頭時載入）', 'Recognition model (loads when camera starts)');
  if (id === 'rawList' || parent?.closest('#rawList')) en = (en || key).replace(/^(\d+) 秒・已標 (\d+) 段$/, '$1 seconds · $2 segments labeled');
  if (key.startsWith('🙏 召會語料確認（')) en = '🙏 Review church life signs (' + key.slice(key.indexOf('（') + 1).replace('弟兄的手語影片）', '’s sign language videos)');
  if (key.startsWith('程式已從') && key.includes('自動切出')) en = 'Church life signs absent from the dictionary, such as brother, church, and meeting, were extracted from sign language videos. Please check whether each sign matches its word.';
  if (key.startsWith('這些片段是程式從')) en = 'These clips were extracted automatically from sign language videos. Compare each sign with the original video, then mark it correct or incorrect. Adjust the start and end if needed. Approved clips are immediately available on this device; submitted clips are added to the shared church life vocabulary each day. Three clips complete a word. Keyboard: Y = yes, N = no, → = next, R = replay.';
  if (key.startsWith('還沒有自動切好的召會語料')) en = 'There are no automatically extracted church life signs yet.';
  if (!en || en === key) {
    for (const { regex, result } of patterns) {
      const match = key.match(regex);
      if (match) { en = result.replace(/\{(\d+)\}/g, (_, n) => match[Number(n) + 1]); break; }
    }
  }
  if (!en) return value;
  return value.replace(/^(\s*)[\s\S]*?(\s*)$/, (_, before, after) => before + en + after);
}
function textNode(node) {
  const parent = node.parentElement;
  if (!parent || parent.closest('script,style,textarea')) return;
  if (parent.closest(content) && !parent.matches('#wordTitle a, #sampleList .tag, #sampleList button, #wordList .muted')) {
    const saved = originals.get(node);
    const placeholder = parent.hasAttribute('data-i18n-placeholder');
    if (!placeholder && !(saved && (node.data === saved.zh || node.data === saved.en))) return;
  }
  let state = originals.get(node);
  if (!state || (node.data !== state.zh && node.data !== state.en)) {
    const zh = node.data; state = { zh, en: translate(zh, parent) }; originals.set(node, state);
  }
  const value = lang === 'en' ? state.en : state.zh;
  if (node.data !== value) node.data = value;
}
function element(el) {
  if (el.closest('script,style')) return;
  if (el.closest(content) && !el.matches('#sampleList button, #wordTitle a')) return;
  for (const attr of attrs) {
    if (!el.hasAttribute(attr)) continue;
    const key = `data-i18n-${attr}`, current = el.getAttribute(attr);
    let zh = el.getAttribute(key);
    if (zh === null || (current !== zh && current !== translate(zh))) { zh = current; el.setAttribute(key, zh); }
    const value = lang === 'en' ? translate(zh) : zh;
    if (current !== value) el.setAttribute(attr, value);
  }
}
function scan(root) {
  if (root.nodeType === Node.TEXT_NODE) return textNode(root);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  element(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) { const node = walker.currentNode; node.nodeType === Node.TEXT_NODE ? textNode(node) : element(node); }
}
const originalPrompt = window.prompt.bind(window);
window.prompt = (message, defaultValue) => originalPrompt(lang === 'en' ? translate(message) : message, defaultValue);
const observer = new MutationObserver(records => {
  for (const r of records) {
    if (r.type === 'characterData') textNode(r.target);
    else if (r.type === 'attributes') element(r.target);
    else for (const node of r.addedNodes) scan(node);
  }
});
function render() {
  observer.disconnect();
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  for (const id of ['langToggle', 'guideLangToggle']) {
    const button = document.getElementById(id);
    button.setAttribute('aria-label', lang === 'zh' ? '切換介面語言' : 'Switch interface language');
    button.setAttribute('data-i18n-aria-label', lang === 'zh' ? '切換介面語言' : 'Switch interface language');
  }
  scan(document.documentElement);
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attrs });
}
for (const id of ['langToggle', 'guideLangToggle']) document.getElementById(id).addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh'; setLanguage(storage, lang); render();
});
render();
