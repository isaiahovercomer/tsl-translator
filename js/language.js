// Use the browser's preferred language list, falling back only when it is absent.
export function detectLanguage(languages, language = '') {
  const choices = languages?.length ? languages : [language];
  return choices.some(value => /^zh(?:-|$)/i.test(value)) ? 'zh' : 'en';
}

// An explicit choice takes priority; inaccessible storage must not prevent startup.
export function preferredLanguage(storage, languages, language = '') {
  try {
    const saved = storage?.getItem('lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {}
  return detectLanguage(languages, language);
}

export function setLanguage(storage, language) {
  if (language !== 'zh' && language !== 'en') throw new RangeError('Unsupported language');
  try { storage?.setItem('lang', language); } catch {}
}
