// Static interface templates; captured values are preserved unchanged.
export const PATTERNS = [
  [
    [
      "辨識 ",
      " 個詞"
    ],
    "Recognizing {0} words"
  ],
  [
    [
      "語料庫：",
      " 個詞、",
      " 筆樣本"
    ],
    "Corpus: {0} words, {1} samples"
  ],
  [
    [
      "寫實手譯員：",
      " 個詞有影片，其他詞先用插畫人像"
    ],
    "Realistic interpreter: videos for {0} words; illustrated interpreter used for the rest"
  ],
  [
    [
      "還有 ",
      " 句：",
      "",
      ""
    ],
    "{0} sentences remaining: {1}{2}"
  ],
  [
    [
      "辨識模型 ",
      ""
    ],
    "Recognition model {0}"
  ],
  [
    [
      "現在顯示：",
      ""
    ],
    "Currently shown: {0}"
  ],
  [
    [
      "・模型 ",
      " ms"
    ],
    " · Model {0} ms"
  ],
  [
    [
      "鏡頭 ",
      " 格/秒・偵測 ",
      " ms・比對 ",
      " ms",
      "",
      ""
    ],
    "Camera {0} fps · detection {1} ms · matching {2} ms{3}{4}"
  ],
  [
    [
      "手機有點跟不上（每秒 ",
      " 格），辨識會變差：關掉其他 App，或在設定改用 2D 手譯員"
    ],
    "The phone is running slowly ({0} fps), which can reduce accuracy. Close other apps or choose a 2D interpreter in Settings."
  ],
  [
    [
      "",
      " 個詞、",
      " 筆樣本（共用 ",
      "、本機 ",
      "）・一般生活用語 ",
      " 詞、召會生活用語 ",
      " 詞"
    ],
    "{0} words, {1} samples ({2} shared, {3} local) · {4} everyday words, {5} church life words"
  ],
  [
    [
      "顯示更多（還有 ",
      " 個詞）"
    ],
    "Show more ({0} words remaining)"
  ],
  [
    [
      "已加入收集清單：「",
      "」（收集模式「說話時手譯員比不出來的詞」）"
    ],
    "Added to the collection list: “{0}”"
  ],
  [
    [
      "已加入這支手機的收集清單：「",
      "」。到設定打開「幫忙改進辨識」，大家的收集清單也會看到"
    ],
    "Added to this phone’s collection list: “{0}”. Enable Help improve recognition in Settings to share it."
  ],
  [
    [
      "匯入 ",
      " 筆"
    ],
    "Imported {0} samples"
  ],
  [
    [
      "鏡頭錄製：",
      ""
    ],
    "Camera recording: {0}"
  ],
  [
    [
      "完成：",
      " 秒、",
      " 格骨架資料。影片已丟棄。"
    ],
    "Finished: {0} seconds, {1} skeleton frames. The video was discarded."
  ],
  [
    [
      "擷取中：",
      " 秒（有偵測到人的 ",
      " 格）"
    ],
    "Capturing: {0} seconds ({1} frames with a person detected)"
  ],
  [
    [
      "完成：",
      " 秒骨架。請在下方切段標註。"
    ],
    "Finished: {0} seconds of skeleton data. Label the segments below."
  ],
  [
    [
      "",
      " 秒 / ",
      " 秒"
    ],
    "{0} seconds / {1} seconds"
  ],
  [
    [
      "",
      " – ",
      " 秒（",
      " 格）"
    ],
    "{0} – {1} seconds ({2} frames)"
  ],
  [
    [
      "已加入「",
      "」"
    ],
    "Added “{0}”"
  ],
  [
    [
      "下載中 ",
      "／",
      "（",
      " MB）…"
    ],
    "Downloading {0}/{1} ({2} MB)…"
  ],
  [
    [
      "有 ",
      " 個檔案沒下載到（網路不穩？），可以再按一次"
    ],
    "{0} files could not be downloaded. Please try again."
  ],
  [
    [
      "離線準備好了：",
      " 個常用詞"
    ],
    "Ready for offline use: {0} common words"
  ],
  [
    [
      "已準備 ",
      " 個常用詞（",
      " MB，",
      "，版本 ",
      "）",
      ""
    ],
    "Ready: {0} common words ({1} MB, {2}, version {3}){4}"
  ],
  [
    [
      "",
      " 句、",
      " 個手勢（",
      " 個太不像沒送）；AI 換掉第一候選 ",
      "、你改正 ",
      "；第一候選距離中位數 ",
      "（門檻 ",
      "）"
    ],
    "{0} sentences, {1} gestures ({2} too dissimilar to send); AI changed the first candidate {3}, you corrected {4}; median first-candidate distance {5} (threshold {6})"
  ],
  [
    [
      "",
      "權限被拒絕了。按「使用說明」看怎麼打開。"
    ],
    "{0} permission was denied. See Instructions to enable it."
  ],
  [
    [
      "找不到",
      "。"
    ],
    "Could not find {0}."
  ],
  [
    [
      "",
      "被其他 App 佔用中（例如視訊通話、相機），請先關掉再試。"
    ],
    "{0} is in use by another app. Close that app and try again."
  ],
  [
    [
      "這個瀏覽器不能用",
      "，請用 Chrome 或 Safari 打開。"
    ],
    "This browser cannot use {0}; open this page in Chrome or Safari."
  ],
  [
    [
      "",
      "無法開啟："
    ],
    "Could not open {0}: "
  ],
  [
    [
      "這支手機已經錄了 ",
      " 次"
    ],
    "This phone has recorded {0} times"
  ],
  [
    [
      "，還有 ",
      " 次沒上傳"
    ],
    ", {0} recordings remain to upload"
  ],
  [
    [
      "",
      "・第 ",
      "／",
      " 個"
    ],
    "{0} · {1} / {2}"
  ],
  [
    [
      "（大家已錄 ",
      " 次、",
      " 人）"
    ],
    "({0} recordings from {1} people)"
  ],
  [
    [
      "● 錄自然動作中…",
      " 秒"
    ],
    "● Recording natural movement… {0} seconds"
  ],
  [
    [
      "✓ 第 ",
      " 次錄好了，再比一次"
    ],
    "✓ Recording {0} saved. Sign again."
  ],
  [
    [
      "；最缺：",
      ""
    ],
    "; most needed: {0}"
  ],
  [
    [
      "已上傳 ",
      " 次，謝謝！"
    ],
    "Uploaded {0} recordings. Thank you!"
  ],
  [
    [
      "",
      " 支影片切出 ",
      " 個詞的候選片段；你已確認好 ",
      " 個詞。"
    ],
    "{0} videos produced candidate clips for {1} words; you have reviewed {2} words."
  ],
  [
    [
      "（",
      " 更新）"
    ],
    "(updated {0})"
  ],
  [
    [
      "",
      " 句字幕有這個詞、找到 ",
      " 段，",
      ""
    ],
    "{0} captions contain this word; {1} clips found, {2}"
  ],
  [
    [
      "只有 ",
      " 句字幕有，還不能找"
    ],
    "Only {0} captions contain this word; not enough to search yet"
  ],
  [
    [
      "「",
      "」：",
      " 段候選"
    ],
    "“{0}”: {1} candidate clips"
  ],
  [
    [
      "✅ 是「",
      "」"
    ],
    "✅ Yes, “{0}”"
  ],
  [
    [
      "",
      " 秒（",
      "～",
      "）"
    ],
    "{0} seconds ({1}–{2})"
  ],
  [
    [
      "有 ",
      " 個確認結果還沒送出。送出後，每天會自動收進共用語料庫，大家的手譯員都會用到。"
    ],
    "{0} review results are waiting to be submitted. Submitted results are added to the shared corpus daily."
  ],
  [
    [
      "☁ 送出 ",
      " 筆，謝謝！"
    ],
    "☁ Submitted {0} results. Thank you!"
  ]
];
