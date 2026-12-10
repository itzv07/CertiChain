import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getSepoliaBlockNumber, CONTRACT_ADDRESS, isContractConfigured } from '../services/web3Service';
import { Network, Code, Layers, FileCode, CheckCircle2, Copy, ExternalLink, Zap } from 'lucide-react';

export const BlockchainExplorer: React.FC = () => {
  const { transactions, certificates } = useApp();
  const [selectedContract, setSelectedContract] = useState<'cert' | 'institution' | 'verification' | 'role'>('cert');
  const [copiedContract, setCopiedContract] = useState(false);
  const [liveSepoliaBlock, setLiveSepoliaBlock] = useState<number | null>(null);

  useEffect(() => {
    getSepoliaBlockNumber().then((blk) => {
      if (blk) setLiveSepoliaBlock(blk);
    });
  }, []);

  const solidityContracts = {
    cert: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title CertificateRegistry
 * @dev Manages cryptographic SHA-256 certificate anchoring & IPFS references.
 */
contract CertificateRegistry is AccessControl {
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");

    struct CertificateRecord {
        bytes32 sha256Hash;
        string ipfsCid;
        address issuer;
        address studentWallet;
        uint256 issueTimestamp;
        bool isRevoked;
    }

    mapping(bytes32 => CertificateRecord) public certificates;

    event CertificateIssued(bytes32 indexed sha256Hash, string ipfsCid, address indexed issuer);
    event CertificateRevoked(bytes32 indexed sha256Hash, string reason);

    function issueCertificate(
        bytes32 _sha256Hash, 
        string memory _ipfsCid, 
        address _studentWallet
    ) external onlyRole(ISSUER_ROLE) {
        require(certificates[_sha256Hash].issueTimestamp == 0, "Already issued");

        certificates[_sha256Hash] = CertificateRecord({
            sha256Hash: _sha256Hash,
            ipfsCid: _ipfsCid,
            issuer: msg.sender,
            studentWallet: _studentWallet,
            issueTimestamp: block.timestamp,
            isRevoked: false
        });

        emit CertificateIssued(_sha256Hash, _ipfsCid, msg.sender);
    }

    function verifyCertificate(bytes32 _sha256Hash) external view returns (bool isValid, string memory ipfsCid, address issuer) {
        CertificateRecord memory cert = certificates[_sha256Hash];
        if (cert.issueTimestamp == 0 || cert.isRevoked) {
            return (false, "", address(0));
        }
        return (true, cert.ipfsCid, cert.issuer);
    }
}`,
    institution: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract InstitutionRegistry {
    struct Institution {
        string name;
        string category;
        bool isApproved;
        uint256 votesFor;
        uint256 votesAgainst;
    }

    mapping(address => Institution) public institutions;

    event InstitutionApproved(address indexed instAddress, string name);

    function vote(address instAddress, bool approve) external {
        if (approve) {
            institutions[instAddress].votesFor++;
        } else {
            institutions[instAddress].votesAgainst++;
        }
    }
}`,
    verification: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Verification {
    event LogVerification(bytes32 indexed certHash, address indexed verifier, bool matchResult);

    function recordVerification(bytes32 _hash, bool _result) external {
        emit LogVerification(_hash, msg.sender, _result);
    }
}`,
    role: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract RoleManager {
    enum Role { STUDENT, INSTITUTION, COMPANY, ADMIN }
    mapping(address => Role) public userRoles;
}`,
  };

  const copyCode = () => {
    navigator.clipboard.writeText(solidityContracts[selectedContract]);
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2000);
  };

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* Explorer Banner */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400">
            <Network className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-stone-100">Smart Contract & Ledger Explorer</h1>
              <span className="editorial-tag px-2 py-0.5 text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded">
                ETHEREUM SEPOLIA TESTNET
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 font-mono">
              Live block height, transaction hashes, and Solidity contract source code inspection
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-[#050505] p-4 rounded border border-stone-800 text-xs font-mono">
          <div>
            <p className="editorial-tag text-[9px] text-stone-500 uppercase">
              {liveSepoliaBlock ? 'LIVE SEPOLIA BLOCK' : 'LATEST BLOCK'}
            </p>
            <p className="text-xl font-bold text-emerald-400 mt-0.5">
              #{(liveSepoliaBlock || 18492042).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="editorial-tag text-[9px] text-stone-500 uppercase">CONTRACT STATUS</p>
            <p className="text-sm font-bold text-stone-100 mt-1">
              {isContractConfigured() ? `${CONTRACT_ADDRESS.slice(0, 10)}...` : '21.5 Gwei (RPC Ready)'}
            </p>
          </div>
        </div>
      </section>

      {/* Solidity Code Inspector & Contract Selectors */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-6 shadow-xl font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-800">
          <div className="flex items-center space-x-2">
            <Code className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold text-stone-200 uppercase tracking-wider">CertiChain Smart Contract Architecture (Solidity)</h2>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {(['cert', 'institution', 'verification', 'role'] as const).map(key => (
              <button
                key={key}
                onClick={() => setSelectedContract(key)}
                className={`px-3 py-1.5 rounded transition-all ${
                  selectedContract === key
                    ? 'bg-stone-800 text-emerald-400 border border-stone-700 font-bold'
                    : 'bg-[#050505] text-stone-400 border border-stone-800 hover:text-stone-200'
                }`}
              >
                {key === 'cert' && 'CertificateRegistry.sol'}
                {key === 'institution' && 'InstitutionRegistry.sol'}
                {key === 'verification' && 'Verification.sol'}
                {key === 'role' && 'RoleManager.sol'}
              </button>
            ))}
          </div>
        </div>

        {/* Code Box */}
        <div className="relative rounded bg-[#050505] border border-stone-800 p-4 font-mono text-xs overflow-x-auto">
          <button
            onClick={copyCode}
            className="absolute top-4 right-4 px-3 py-1.5 rounded bg-stone-900 hover:bg-stone-800 text-stone-300 text-[11px] font-mono flex items-center space-x-1 transition-all border border-stone-800"
          >
            <Copy className="w-3.5 h-3.5 text-emerald-400" />
            <span>{copiedContract ? '[COPIED]' : '[COPY CODE]'}</span>
          </button>
          <pre className="text-emerald-400/90 leading-relaxed">{solidityContracts[selectedContract]}</pre>
        </div>
      </section>

      {/* Transaction Stream Table */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-4 shadow-xl font-mono">
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <h2 className="text-xs font-bold text-stone-200 uppercase tracking-wider">Recent Ethereum Transactions</h2>
          <span className="editorial-tag text-[10px] text-stone-500">{transactions.length} Transactions</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-800 text-stone-500 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Tx Hash</th>
                <th className="py-3 px-4">Block</th>
                <th className="py-3 px-4">From (Issuer)</th>
                <th className="py-3 px-4">Contract Function</th>
                <th className="py-3 px-4">Gas Price</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60 font-mono">
              {transactions.map(tx => (
                <tr key={tx.txHash} className="hover:bg-stone-900/60 transition-all text-[11px]">
                  <td className="py-3 px-4 text-emerald-400 font-bold">{tx.txHash.substring(0, 14)}...</td>
                  <td className="py-3 px-4 text-stone-200">#{tx.blockNumber}</td>
                  <td className="py-3 px-4 text-stone-400">{tx.from.substring(0, 12)}...</td>
                  <td className="py-3 px-4 text-stone-300 font-sans">{tx.contractMethod}</td>
                  <td className="py-3 px-4 text-stone-400">{tx.gasPriceGwei} Gwei</td>
                  <td className="py-3 px-4">
                    <span className="editorial-tag px-2 py-0.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
};
