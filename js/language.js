// Use the browser's preferred language list, falling back only when it is absent.
export function detectLanguage(languages, language = '') {
  const choices = languages?.length ? languages : [language];
  return choices.some(value => /^zh(?:-|$)/i.test(value)) ? 'zh' : 'en';
}
