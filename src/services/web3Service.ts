/// <reference types="vite/client" />
import { ethers } from 'ethers';

export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_RPC_URL =
  import.meta.env.VITE_SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com';
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

export const CERTICHAIN_REGISTRY_ABI = [
  'function proposeInstitute(address _candidate, string _name, string _accreditationNo) external returns (uint256)',
  'function voteInstitute(uint256 _proposalId, bool _approve) external',
  'function addCertificate(bytes32 _sha256Hash, string _ipfsCid, address _studentWallet, bytes _signature) external',
  'function correctCertificate(bytes32 _oldHash, bytes32 _newHash, string _newIpfsCid, bytes _newSignature, string _reason) external',
  'function revokeCertificate(bytes32 _sha256Hash, string _reason) external',
  'function verifyCertificate(bytes32 _sha256Hash) external view returns (bool isValid, bool isDefective, string ipfsCid, address issuer, uint256 issuedAt, bytes32 replacedByHash)',
  'function getTrustedInstituteCount() external view returns (uint256)',
];

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function isMetaMaskAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean(window.ethereum);
}

export function isContractConfigured(): boolean {
  return Boolean(CONTRACT_ADDRESS && ethers.isAddress(CONTRACT_ADDRESS));
}

export function toBytes32Hash(sha256Hex: string): string {
  const clean = sha256Hex.startsWith('0x') ? sha256Hex : `0x${sha256Hex}`;
  if (clean.length === 66) return clean;
  return ethers.keccak256(ethers.toUtf8Bytes(sha256Hex));
}

export async function connectMetaMaskWallet(): Promise<{
  address: string;
  chainId: number;
  provider: ethers.BrowserProvider;
  signer: ethers.JsonRpcSigner;
}> {
  if (!isMetaMaskAvailable()) {
    throw new Error('MetaMask is not installed. Please install MetaMask to sign Sepolia transactions.');
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send('eth_requestAccounts', []);
  let network = await provider.getNetwork();

  if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }],
      });
      network = await provider.getNetwork();
    } catch {
      throw new Error('Please switch MetaMask to the Ethereum Sepolia Testnet (Chain ID 11155111).');
    }
  }

  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  return { address, chainId: Number(network.chainId), provider, signer };
}

export async function getSepoliaBlockNumber(): Promise<number | null> {
  try {
    const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
    return await provider.getBlockNumber();
  } catch {
    return null;
  }
}

export async function signHashWithMetaMask(sha256Hex: string): Promise<{
  signature: string;
  signerAddress: string;
}> {
  const { signer, address } = await connectMetaMaskWallet();
  const message = `CertiChain Credential Digest: ${toBytes32Hash(sha256Hex)}`;
  const signature = await signer.signMessage(message);
  return { signature, signerAddress: address };
}

export async function addCertificateOnChain(params: {
  sha256Hash: string;
  ipfsCid: string;
  studentWallet: string;
  signature: string;
}): Promise<{ txHash: string; blockNumber: number; gasUsed: number; gasPriceGwei: number }> {
  if (!isContractConfigured()) {
    throw new Error('VITE_CONTRACT_ADDRESS is not configured.');
  }
  const { signer } = await connectMetaMaskWallet();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, CERTICHAIN_REGISTRY_ABI, signer);
  const bytes32Hash = toBytes32Hash(params.sha256Hash);
  const studentAddr = ethers.isAddress(params.studentWallet) ? params.studentWallet : ethers.ZeroAddress;
  const sigBytes = params.signature.startsWith('0x')
    ? params.signature
    : ethers.toUtf8Bytes(params.signature);

  const tx = await contract.addCertificate(bytes32Hash, params.ipfsCid, studentAddr, sigBytes);
  const receipt = await tx.wait();
  const gasPriceWei = receipt.gasPrice ?? 21_000_000_000n;
  return {
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: Number(receipt.gasUsed),
    gasPriceGwei: Number(ethers.formatUnits(gasPriceWei, 'gwei')),
  };
}

export async function verifyCertificateOnChain(sha256Hash: string): Promise<{
  isValid: boolean;
  isDefective: boolean;
  ipfsCid: string;
  issuer: string;
  issuedAt: number;
  replacedByHash: string;
} | null> {
  if (!isContractConfigured()) return null;
  try {
    const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CERTICHAIN_REGISTRY_ABI, provider);
    const [isValid, isDefective, ipfsCid, issuer, issuedAt, replacedByHash] =
      await contract.verifyCertificate(toBytes32Hash(sha256Hash));
    return {
      isValid,
      isDefective,
      ipfsCid,
      issuer,
      issuedAt: Number(issuedAt),
      replacedByHash,
    };
  } catch {
    return null;
  }
}
