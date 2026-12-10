export interface IpfsPinResponse {
  cid: string;
  pinned: boolean;
  provider?: 'filebase' | 'pinata' | 'local-sha256';
  gatewayUrl: string | null;
  note?: string;
}

export async function pinCertificateToIpfs(
  metadata: Record<string, unknown>,
  name?: string
): Promise<IpfsPinResponse> {
  const response = await fetch('/api/ipfs/pin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metadata, name }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.details || err.error || 'IPFS pinning request failed');
  }

  return response.json();
}
