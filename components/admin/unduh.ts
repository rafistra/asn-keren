/** Unduh file dari string base64 di browser. */
export function unduhBase64(b64: string, nama: string, tipe = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([arr], { type: tipe }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
