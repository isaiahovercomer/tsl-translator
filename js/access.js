// 使用碼只留在目前頁面的記憶體，不寫入瀏覽器儲存空間。
let code = '';
export function setAccessCode(value) { code = value.trim(); }
export function accessHeaders() { return code ? { 'x-access-code': code } : {}; }
