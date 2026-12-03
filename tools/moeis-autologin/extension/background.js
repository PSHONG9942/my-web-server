const SHORTCUT_TARGET_URL = "https://idme.moe.gov.my/login#moeis-auto";

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg !== "object") return false;

  if (msg.type === "START_AUTO_LOGIN") {
    const runId = String(Date.now());
    chrome.storage.local.set(
      {
        autoRunUntil: Date.now() + 180000,
        autoRunId: runId,
        lastError: ""
      },
      () => {
        chrome.tabs.create({ url: "https://moeispel.moe.gov.my/" }, () => {
          sendResponse({ ok: true, runId });
        });
      }
    );
    return true;
  }

  if (msg.type === "DOWNLOAD_SHORTCUT") {
    const content = `[InternetShortcut]\r\nURL=${SHORTCUT_TARGET_URL}\r\n`;
    const dataUrl =
      "data:application/octet-stream;charset=utf-8," + encodeURIComponent(content);
    chrome.downloads.download(
      {
        url: dataUrl,
        filename: "MOEIS-AutoLogin.url",
        conflictAction: "overwrite",
        saveAs: false
      },
      (downloadId) => {
        if (chrome.runtime.lastError) {
          sendResponse({ ok: false, error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ ok: true, downloadId });
        }
      }
    );
    return true;
  }

  return false;
});
