const selectors = {
  uploadBtn: document.getElementById("upload-btn"),
  downloadBtn: document.getElementById("download-btn"),
  loginBtn: document.getElementById("login-btn"),
  threadCount: document.getElementById("thread-count"),
  incognitoToggle: document.getElementById("incognito-toggle"),
  uploadStatus: document.getElementById("upload-status"),
  uploadColumns: document.getElementById("upload-columns"),
  downloadStatus: document.getElementById("download-status"),
  loginStatus: document.getElementById("login-status"),
  loginTime: document.getElementById("login-time"),
};

function setStatus(el, message) {
  if (el) {
    el.textContent = message;
  }
}

function parseColumnNames(rawText) {
  if (!rawText) return [];
  const firstLine = rawText.split(/\r?\n/).find((line) => line.trim().length);
  if (!firstLine) return [];
  const delimiter = firstLine.includes("\t") ? "\t" : ",";
  return firstLine
    .split(delimiter)
    .map((token) => token.trim())
    .filter(Boolean);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "0 bytes";
  if (bytes < 1024) return `${bytes} bytes`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  for (const unit of units) {
    if (value < 1024) return `${value.toFixed(1)} ${unit}`;
    value /= 1024;
  }
  return `${value.toFixed(1)} TB`;
}

function handleUpload() {
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".csv,.txt,.json";
  fileInput.style.display = "none";
  document.body.appendChild(fileInput);
  fileInput.addEventListener("change", () => {
    const [file] = fileInput.files || [];
    fileInput.remove();
    if (!file) {
      setStatus(selectors.uploadStatus, "Upload canceled.");
      setStatus(selectors.uploadColumns, "Columns: —");
      return;
    }
    setStatus(
      selectors.uploadStatus,
      `Loaded ${file.name} (${formatBytes(file.size)})`
    );

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result || "";
      const columns = parseColumnNames(text);
      if (columns.length) {
        setStatus(
          selectors.uploadColumns,
          `Columns: ${columns.slice(0, 6).join(", ")}${
            columns.length > 6 ? "…" : ""
          }`
        );
      } else {
        setStatus(selectors.uploadColumns, "Columns: Unable to detect format.");
      }
    };
    reader.onerror = () => {
      setStatus(selectors.uploadColumns, "Columns: Failed to read file.");
    };
    reader.readAsText(file);
  });
  fileInput.click();
}

function handleDownload() {
  setStatus(selectors.downloadStatus, "Preparing template…");
  const csvTemplate = [
    "email,password,portal_url",
    "sample@example.com,Secret123,https://portal.example.com",
  ].join("\n");
  const blob = new Blob([csvTemplate], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "taha-login-template.csv";
  anchor.click();
  URL.revokeObjectURL(url);
  setStatus(selectors.downloadStatus, "Template downloaded.");
}

function handleLogin() {
  const threads = parseInt(selectors.threadCount.value, 10) || 1;
  const incognito = selectors.incognitoToggle.checked;
  setStatus(
    selectors.loginStatus,
    `Launching ${threads} browser${threads > 1 ? "s" : ""}${
      incognito ? " in incognito…" : "…"
    }`
  );
  setStatus(selectors.loginTime, "Time: estimating…");
  const start = Date.now();
  setTimeout(() => {
    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    setStatus(selectors.loginStatus, "Login automation finished.");
    setStatus(selectors.loginTime, `Time: ${elapsed}s`);
  }, Math.min(3000, 800 + threads * 200));
}

function wireEvents() {
  selectors.uploadBtn?.addEventListener("click", handleUpload);
  selectors.downloadBtn?.addEventListener("click", handleDownload);
  selectors.loginBtn?.addEventListener("click", handleLogin);
}

function connectPywebview() {
  if (!window.pywebview || !window.pywebview.api) {
    return;
  }
  window.pywebview.api
    .portal_ready()
    .then((message) => {
      setStatus(selectors.loginStatus, message);
    })
    .catch((err) => {
      console.error("Failed to link with pywebview:", err);
    });
}

document.addEventListener("DOMContentLoaded", () => {
  wireEvents();
  connectPywebview();
});
