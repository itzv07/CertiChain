/**
 * CertiChain Cryptographic Utilities
 * Provides SHA-256 hashing, Merkle Root generation, 1 MB (8,388,608-bit) Bloom Filter
 * probabilistic O(1) search (FN = CH mod TI), and real Web Crypto asymmetric signing.
 */

// SHA-256 Hash generator using browser SubtleCrypto
export async function generateSHA256(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const buffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Synchronous FNV-1a 64-bit-like hex digest for UI previews when async is unavailable
export function sha256Sync(str: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `0x${part1}${part2}`;
}

// Computes a Merkle Tree Root from an array of leaf hashes
export async function computeMerkleRoot(hashes: string[]): Promise<string> {
  if (hashes.length === 0) return '0x0';
  if (hashes.length === 1) return hashes[0].startsWith('0x') ? hashes[0] : `0x${hashes[0]}`;

  let currentLevel = [...hashes];
  while (currentLevel.length > 1) {
    const nextLevel: string[] = [];
    for (let i = 0; i < currentLevel.length; i += 2) {
      if (i + 1 < currentLevel.length) {
        const combined = currentLevel[i] + currentLevel[i + 1];
        const parent = await generateSHA256(combined);
        nextLevel.push(parent);
      } else {
        nextLevel.push(currentLevel[i]);
      }
    }
    currentLevel = nextLevel;
  }
  return currentLevel[0].startsWith('0x') ? currentLevel[0] : `0x${currentLevel[0]}`;
}

/**
 * 1 MB Bit-Array Bloom Filter (TI = 8,388,608 bits by default)
 * Implements FN = (CH) mod TI from IEEE Access 2025 Section III-E
 * using a compact Uint8Array bitset (1 byte per 8 bits).
 */
export const DEFAULT_BLOOM_FILTER_BITS = 8_388_608; // 1 MB = 1024 * 1024 * 8 bits

export class BloomFilter {
  private size: number;
  private bitArray: Uint8Array;
  private hashCount: number;
  private itemCount = 0;

  constructor(size = DEFAULT_BLOOM_FILTER_BITS, hashCount = 4) {
    this.size = size;
    this.bitArray = new Uint8Array(Math.ceil(size / 8));
    this.hashCount = hashCount;
  }

  // Maps item + seed into [0, TI) via FN = (CH) mod TI
  private hashFn(item: string, seed: number): number {
    let hash = 2166136261 ^ seed;
    for (let i = 0; i < item.length; i++) {
      hash ^= item.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) % this.size;
  }

  private setBit(idx: number): void {
    const byteIdx = idx >>> 3;
    const bitOffset = idx & 7;
    this.bitArray[byteIdx] |= 1 << bitOffset;
  }

  private getBit(idx: number): boolean {
    const byteIdx = idx >>> 3;
    const bitOffset = idx & 7;
    return (this.bitArray[byteIdx] & (1 << bitOffset)) !== 0;
  }

  public add(item: string): void {
    const normalized = item?.trim().toLowerCase();
    if (!normalized) return;
    for (let i = 0; i < this.hashCount; i++) {
      const idx = this.hashFn(normalized, i + 1);
      this.setBit(idx);
    }
    this.itemCount++;
  }

  public mayContain(item: string): boolean {
    const normalized = item?.trim().toLowerCase();
    if (!normalized) return false;
    for (let i = 0; i < this.hashCount; i++) {
      const idx = this.hashFn(normalized, i + 1);
      if (!this.getBit(idx)) return false;
    }
    return true;
  }

  public contains(item: string): boolean {
    return this.mayContain(item);
  }

  public has(item: string): boolean {
    return this.mayContain(item);
  }

  public getStats(): { totalBits: number; sizeBytes: number; hashFunctions: number; itemsAdded: number } {
    return {
      totalBits: this.size,
      sizeBytes: this.bitArray.byteLength,
      hashFunctions: this.hashCount,
      itemsAdded: this.itemCount,
    };
  }

  public reset(): void {
    this.bitArray.fill(0);
    this.itemCount = 0;
  }
}

// Real Web Crypto ECDSA P-256 keypair generation & signing for Institutions
export async function generateInstitutionKeyPair(): Promise<{ publicKeyJwk: string; privateKeyJwk: string }> {
  const keyPair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
  const publicKeyJwk = JSON.stringify(await crypto.subtle.exportKey('jwk', keyPair.publicKey));
  const privateKeyJwk = JSON.stringify(await crypto.subtle.exportKey('jwk', keyPair.privateKey));
  return { publicKeyJwk, privateKeyJwk };
}

export async function signHashWithPrivateKey(hashHex: string, privateKeyJwkStr: string): Promise<string> {
  const privateKey = await crypto.subtle.importKey(
    'jwk',
    JSON.parse(privateKeyJwkStr),
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
  const data = new TextEncoder().encode(hashHex);
  const sigBuffer = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privateKey, data);
  return Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyHashSignature(
  hashHex: string,
  signatureHex: string,
  publicKeyJwkStr: string
): Promise<boolean> {
  try {
    const publicKey = await crypto.subtle.importKey(
      'jwk',
      JSON.parse(publicKeyJwkStr),
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
    const sigBytes = new Uint8Array(
      signatureHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
    );
    const data = new TextEncoder().encode(hashHex);
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, publicKey, sigBytes, data);
  } catch {
    return false;
  }
}

// Generate deterministic content-addressed IPFS CIDv1-style fallback when Pinata is unconfigured
export function generateIpfsCid(content: string): string {
  const hex = sha256Sync(content).replace(/^0x/, '');
  return `bafkreib${hex.padEnd(52, 'a').slice(0, 52)}`;
}

// Generate realistic Ethereum Transaction Hash (used only when offline/no MetaMask)
export function generateEthereumTxHash(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return '0x' + Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Generate Ethereum Wallet Address
export function generateEthereumWalletAddress(): string {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return '0x' + Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}
