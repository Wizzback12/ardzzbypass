const $ = (id) => document.getElementById(id);
let cleanedUrl = "";

const trackingParams = [
  /^utm_/i, /^fbclid$/i, /^gclid$/i, /^dclid$/i, /^msclkid$/i,
  /^mc_cid$/i, /^mc_eid$/i, /^igshid$/i, /^ref_src$/i
];

function cleanLink(raw) {
  let value = raw.trim();
  if (!value) throw new Error("Masukkan link terlebih dahulu.");
  if (!/^https?:\/\//i.test(value)) value = "https://" + value;

  let url;
  try { url = new URL(value); } catch { throw new Error("Format URL tidak valid."); }
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Protokol link tidak didukung.");
  if (!url.hostname || !url.hostname.includes(".")) throw new Error("Nama domain tidak valid.");
  if (url.username || url.password) throw new Error("URL dengan informasi login tidak diizinkan.");

  for (const key of [...url.searchParams.keys()]) {
    if (trackingParams.some((pattern) => pattern.test(key))) url.searchParams.delete(key);
  }
  url.hash = url.hash || "";
  return url.toString();
}

$("cleanBtn").addEventListener("click", () => {
  $("message").textContent = "";
  try {
    cleanedUrl = cleanLink($("urlInput").value);
    $("resultUrl").textContent = cleanedUrl;
    $("resultCard").classList.remove("hidden");
    $("message").textContent = "Link berhasil dirapikan. Periksa alamat sebelum dibuka.";
    $("message").style.color = "#8df5c2";
  } catch (err) {
    $("resultCard").classList.add("hidden");
    $("message").textContent = err.message;
    $("message").style.color = "#ffbd9d";
  }
});

$("pasteBtn").addEventListener("click", async () => {
  try {
    $("urlInput").value = await navigator.clipboard.readText();
    $("message").textContent = "Link berhasil ditempel.";
    $("message").style.color = "#8df5c2";
  } catch {
    $("message").textContent = "Clipboard tidak tersedia. Tempel link secara manual.";
  }
});

$("copyBtn").addEventListener("click", async () => {
  if (!cleanedUrl) return;
  try {
    await navigator.clipboard.writeText(cleanedUrl);
    $("copyBtn").textContent = "✓ TERSALIN";
    setTimeout(() => $("copyBtn").textContent = "▣ SALIN LINK", 1500);
  } catch {
    $("message").textContent = "Gagal menyalin. Salin link secara manual.";
  }
});

$("openBtn").addEventListener("click", () => {
  if (!cleanedUrl) return;
  const confirmed = window.confirm("Buka alamat berikut?\n\n" + cleanedUrl + "\n\nPastikan domain ini tepercaya.");
  if (confirmed) window.open(cleanedUrl, "_blank", "noopener,noreferrer");
});

$("urlInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") $("cleanBtn").click();
});
