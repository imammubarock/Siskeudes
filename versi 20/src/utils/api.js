// Deteksi lingkungan Google Apps Script secara dinamis
export const isGasEnvironment = typeof google !== 'undefined' && google.script && google.script.run;

// Masukkan URL Web App Google Apps Script Anda di sini setelah di-deploy
export const GAS_API_URL = "https://script.google.com/macros/s/AKfycbwGuh-4Z97cY9Km8H32XDd5CQfW3EH_sBb3XAYize4Onb8R8Op_Xr0Svi60OjDZKGirqg/exec";

// Deduplikasi request baca (read-only) yang identik agar tidak menembak server berkali-kali
const READ_ACTIONS = new Set(['getSiskeudesData', 'ak_getTransactions']);
const inFlightReads = new Map();

// Helper untuk menjalankan fungsi backend baik lewat GAS langsung maupun REST API eksternal
export const runBackendFunction = (functionName, args, onSuccess, onFailure, options = {}) => {
  const hasExternalApi = GAS_API_URL && GAS_API_URL !== "YOUR_GAS_WEB_APP_URL";
  const safeArgs = Array.isArray(args) ? args : [];

  if (isGasEnvironment) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      [functionName](...safeArgs);
    return true;
  }

  if (!hasExternalApi) {
    return false; // Mengembalikan false agar React menjalankan fallback simulasi lokal
  }

  const isRead = READ_ACTIONS.has(functionName);
  const reqKey = isRead ? `${functionName}:${JSON.stringify(safeArgs)}` : null;

  // Jika request baca identik sedang berjalan, gabungkan ke promise yang sama
  if (reqKey && inFlightReads.has(reqKey)) {
    inFlightReads.get(reqKey)
      .then((res) => onSuccess && onSuccess(res))
      .catch((err) => {
        if (err && err.name === 'AbortError') return;
        onFailure && onFailure(err);
      });
    return true;
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || 35000;
  let timedOut = false;

  const timerId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  // Ikut batalkan bila caller mengirimkan AbortSignal eksternal
  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timerId);
      return true;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const promise = fetch(GAS_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain" // Menghindari request preflight OPTIONS CORS
    },
    body: JSON.stringify({ action: functionName, args: safeArgs }),
    signal: controller.signal
  })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Gagal terhubung ke server database.`);
      }
      return res.json();
    })
    .then((res) => {
      if (res && res.status === "error") {
        throw new Error(res.message || "Terjadi kesalahan di server.");
      }
      return res;
    })
    .catch((err) => {
      if (timedOut) {
        throw new Error("Koneksi ke server Google Sheets melebihi batas waktu. Silakan coba muat ulang.");
      }
      throw err;
    })
    .finally(() => {
      clearTimeout(timerId);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
      if (reqKey) {
        inFlightReads.delete(reqKey);
      }
    });

  if (reqKey) {
    inFlightReads.set(reqKey, promise);
  }

  promise
    .then((res) => onSuccess && onSuccess(res))
    .catch((err) => {
      if (err && err.name === 'AbortError') return;
      onFailure && onFailure(err);
    });

  return true;
};
