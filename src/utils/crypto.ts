/**
 * CertiChain Cryptographic Utilities
 * Provides SHA-256 hashing, Merkle Root generation, Bloom Filter probabilistic search,
 * and digital signature simulation.
 */

// SHA-256 Hash generator using browser SubtleCrypto
export async function generateSHA256(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const buffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Synchronous pseudo SHA256 string computation for instant UI rendering
export function sha256Sync(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  return `0x7a8f${hex}c9e2b14d89a3f0196e5b4c810d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a`;
}

// Computes a Merkle Tree Root from an array of leaf hashes
export async function computeMerkleRoot(hashes: string[]): Promise<string> {
  if (hashes.length === 0) return '0x0';
  if (hashes.length === 1) return hashes[0];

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
  return `0x${currentLevel[0]}`;
}

// Bloom Filter Implementation for O(1) fast certificate presence lookup
export class BloomFilter {
  private size: number;
  private bitArray: boolean[];
  private hashCount: number;

  constructor(size = 1024, hashCount = 3) {
    this.size = size;
    this.bitArray = new Array(size).fill(false);
    this.hashCount = hashCount;
  }

  private hashFn(item: string, seed: number): number {
    let hash = seed;
    for (let i = 0; i < item.length; i++) {
      hash = (hash * 31 + item.charCodeAt(i)) % this.size;
    }
    return Math.abs(hash);
  }

  public add(item: string): void {
    for (let i = 0; i < this.hashCount; i++) {
      const idx = this.hashFn(item, i + 1);
      this.bitArray[idx] = true;
    }
  }

  public mayContain(item: string): boolean {
    if (!item) return false;
    for (let i = 0; i < this.hashCount; i++) {
      const idx = this.hashFn(item, i + 1);
      if (!this.bitArray[idx]) return false;
    }
    return true; // Probabilistic match in O(1) time
  }

  public contains(item: string): boolean {
    return this.mayContain(item);
  }

  public has(item: string): boolean {
    return this.mayContain(item);
  }

  public reset(): void {
    this.bitArray.fill(false);
  }
}

// Generate IPFS CID format (Qm...)
export function generateIpfsCid(content: string): string {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    hash = (hash << 5) - hash + content.charCodeAt(i);
    hash |= 0;
  }
  const cleanHex = Math.abs(hash).toString(36);
  return `QmX7z9${cleanHex.padStart(10, 'k')}pWvY4N1mK3bRt8uJ5vL`;
}

// Generate realistic Ethereum Transaction Hash
export function generateEthereumTxHash(): string {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return hash;
}

// Generate Ethereum Wallet Address
export function generateEthereumWalletAddress(): string {
  const chars = '0123456789abcdefABCDEF';
  let addr = '0x';
  for (let i = 0; i < 40; i++) {
    addr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return addr;
}
