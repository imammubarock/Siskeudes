// Deteksi lingkungan Google Apps Script secara dinamis
export const isGasEnvironment = typeof google !== 'undefined' && google.script && google.script.run;

// Masukkan URL Web App Google Apps Script Anda di sini setelah di-deploy
export const GAS_API_URL = "https://script.google.com/macros/s/AKfycbwGuh-4Z97cY9Km8H32XDd5CQfW3EH_sBb3XAYize4Onb8R8Op_Xr0Svi60OjDZKGirqg/exec";

// Helper untuk menjalankan fungsi backend baik lewat GAS langsung maupun REST API eksternal
export const runBackendFunction = (functionName, args, onSuccess, onFailure) => {
  const hasExternalApi = GAS_API_URL && GAS_API_URL !== "YOUR_GAS_WEB_APP_URL";
  
  if (isGasEnvironment) {
    google.script.run
      .withSuccessHandler(onSuccess)
      .withFailureHandler(onFailure)
      [functionName](...args);
    return true;
  } else if (hasExternalApi) {
    fetch(GAS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain" // Menghindari request preflight OPTIONS CORS
      },
      body: JSON.stringify({ action: functionName, args: args })
    })
    .then(res => res.json())
    .then(res => {
      if (res && res.status === "error") {
        onFailure(new Error(res.message));
      } else {
        onSuccess(res);
      }
    })
    .catch(err => {
      onFailure(err);
    });
    return true;
  }
  return false; // Mengembalikan false agar React menjalankan fallback simulasi lokal
};
