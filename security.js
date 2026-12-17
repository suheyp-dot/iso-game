/**
 * ============================================================================
 *  GÜVENLİK YARDIMCILARI (Web Crypto SHA-256 + Sıkı Girdi Temizleme)
 * ============================================================================
 */

(function () {
  // Web Crypto API (HTTPS / localhost) için yerel SHA-256 + file:// ortamı için yedek RFC 6234 SHA-256
  function fallbackSha256Hex(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }

    const bytes = new TextEncoder().encode(ascii);
    const bitLen = bytes.length * 8;
    const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLen);
    padded.set(bytes);
    padded[bytes.length] = 0x80;

    const view = new DataView(padded.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];

    let h0 = 0x6a09e667;
    let h1 = 0xbb67ae85;
    let h2 = 0x3c6ef372;
    let h3 = 0xa54ff53a;
    let h4 = 0x510e527f;
    let h5 = 0x9b05688c;
    let h6 = 0x1f83d9ab;
    let h7 = 0x5be0cd19;

    const w = new Uint32Array(64);
    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + k[i] + w[i]) >>> 0;
        const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }

    return [h0, h1, h2, h3, h4, h5, h6, h7]
      .map((n) => n.toString(16).padStart(8, "0"))
      .join("");
  }

  async function sha256Hex(text) {
    const str = String(text || "");
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(str);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return fallbackSha256Hex(str);
  }

  /**
   * Sıkı Girdi Temizleme (XSS Koruması):
   * Yalnızca harfler (Türkçe dahil), rakamlar ve boşluklara izin verir; en fazla 25 karakter.
   */
  function sanitizeDisplayName(raw, maxLen = 25) {
    return String(raw || "")
      .replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9 ]+/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLen);
  }

  /** Yazarken canlı filtreleme (son boşluğu koruyarak kullanıcı yazımını bozmaz) */
  function filterLiveInput(raw, maxLen = 25) {
    return String(raw || "")
      .replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9 ]+/g, "")
      .replace(/\s{2,}/g, " ")
      .slice(0, maxLen);
  }

  /** Oda kodu temizleme (yalnızca büyük harf, rakam ve tire) */
  function sanitizeRoomCode(raw) {
    const cleaned = String(raw || "")
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "")
      .slice(0, 10);
    if (/^ISO\d{3}$/.test(cleaned)) {
      return `ISO-${cleaned.slice(3)}`;
    }
    if (/^\d{3}$/.test(cleaned)) {
      return `ISO-${cleaned}`;
    }
    return cleaned;
  }

  /** Bir seçeneğin senaryonun SHA-256 answerHash değeriyle eşleşip eşleşmediğini doğrula */
  async function verifyScenarioAnswer(scenario, optionText) {
    if (!scenario || !scenario.id || !scenario.answerHash || !optionText) return false;
    const digest = await sha256Hex(`${scenario.id}:${optionText}`);
    return digest === scenario.answerHash;
  }

  /** Reveal aşamasında doğru seçeneğin metnini SHA-256 üzerinden bul */
  async function findCorrectOptionText(scenario) {
    if (!scenario || !Array.isArray(scenario.options)) return "";
    for (const optText of scenario.options) {
      if (await verifyScenarioAnswer(scenario, optText)) {
        return optText;
      }
    }
    return "";
  }

  /** Yönetici PIN doğrulama (düz metin PIN kodda saklanmaz) */
  async function verifyAdminPin(enteredPin) {
    const expectedHash = window.APP_CONFIG && window.APP_CONFIG.adminPinHash;
    if (!expectedHash) return false;
    const digest = await sha256Hex(String(enteredPin || "").trim());
    return digest === expectedHash.toLowerCase();
  }

  window.SecurityUtils = {
    sha256Hex,
    sanitizeDisplayName,
    filterLiveInput,
    sanitizeRoomCode,
    verifyScenarioAnswer,
    findCorrectOptionText,
    verifyAdminPin
  };
})();
