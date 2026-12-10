// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CertiChainRegistry
 * @notice Integrated Certificate Authentication & Issuer Validation System
 *         aligned with IEEE Access 2025 ("A Faster, Integrated, and Trusted
 *         Certificate Authentication and Issuer Validation System Based on Blockchain").
 */
contract CertiChainRegistry {
    address public immutable admin;

    struct Institute {
        string name;
        string accreditationNo;
        bool isTrusted;
        bool exists;
    }

    struct InstituteProposal {
        address candidate;
        string name;
        string accreditationNo;
        uint256 votesFor;
        uint256 votesAgainst;
        uint256 requiredValidators;
        bool finalized;
        bool approved;
    }

    struct CertificateRecord {
        bytes32 sha256Hash;
        string ipfsCid;
        address issuer;
        address studentWallet;
        uint256 issuedAt;
        bool isDefective;
        bytes32 replacedByHash;
        bytes signature;
    }

    address[] public trustedInstituteList;
    mapping(address => Institute) public institutes;
    mapping(uint256 => InstituteProposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    uint256 public proposalCount;

    mapping(bytes32 => CertificateRecord) public certificates;
    mapping(bytes32 => bool) public defectiveHashes;

    event InstituteProposed(uint256 indexed proposalId, address indexed candidate, string name);
    event InstituteVoted(uint256 indexed proposalId, address indexed validator, bool approve);
    event InstituteFinalized(uint256 indexed proposalId, address indexed candidate, bool approved);
    event CertificateAdded(bytes32 indexed sha256Hash, string ipfsCid, address indexed issuer, address indexed student);
    event CertificateCorrected(bytes32 indexed oldHash, bytes32 indexed newHash, address indexed issuer, string reason);
    event CertificateRevoked(bytes32 indexed sha256Hash, address indexed issuer, string reason);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    modifier onlyTrustedInstitute() {
        require(institutes[msg.sender].isTrusted, "Caller is not a trusted institute");
        _;
    }

    constructor(string memory _genesisInstituteName, string memory _genesisAccreditation) {
        admin = msg.sender;
        institutes[msg.sender] = Institute({
            name: _genesisInstituteName,
            accreditationNo: _genesisAccreditation,
            isTrusted: true,
            exists: true
        });
        trustedInstituteList.push(msg.sender);
    }

    /// @notice Propose a new institute to join the trusted validator consortium (NewInstitute)
    function proposeInstitute(
        address _candidate,
        string calldata _name,
        string calldata _accreditationNo
    ) external onlyTrustedInstitute returns (uint256 proposalId) {
        require(_candidate != address(0), "Invalid candidate address");
        require(!institutes[_candidate].isTrusted, "Already trusted");

        proposalId = ++proposalCount;
        proposals[proposalId] = InstituteProposal({
            candidate: _candidate,
            name: _name,
            accreditationNo: _accreditationNo,
            votesFor: 0,
            votesAgainst: 0,
            requiredValidators: trustedInstituteList.length,
            finalized: false,
            approved: false
        });

        emit InstituteProposed(proposalId, _candidate, _name);
    }

    /// @notice Unanimous consensus voting: 100% FOR votes required; any AGAINST vote rejects (Vote)
    function voteInstitute(uint256 _proposalId, bool _approve) external onlyTrustedInstitute {
        InstituteProposal storage prop = proposals[_proposalId];
        require(prop.candidate != address(0), "Proposal not found");
        require(!prop.finalized, "Proposal already finalized");
        require(!hasVoted[_proposalId][msg.sender], "Already voted");

        hasVoted[_proposalId][msg.sender] = true;
        emit InstituteVoted(_proposalId, msg.sender, _approve);

        if (!_approve) {
            prop.votesAgainst += 1;
            prop.finalized = true;
            prop.approved = false;
            emit InstituteFinalized(_proposalId, prop.candidate, false);
            return;
        }

        prop.votesFor += 1;
        if (prop.votesFor >= prop.requiredValidators) {
            prop.finalized = true;
            prop.approved = true;
            institutes[prop.candidate] = Institute({
                name: prop.name,
                accreditationNo: prop.accreditationNo,
                isTrusted: true,
                exists: true
            });
            trustedInstituteList.push(prop.candidate);
            emit InstituteFinalized(_proposalId, prop.candidate, true);
        }
    }

    /// @notice Issue and anchor a new certificate hash on-chain (AddCertificate)
    function addCertificate(
        bytes32 _sha256Hash,
        string calldata _ipfsCid,
        address _studentWallet,
        bytes calldata _signature
    ) external onlyTrustedInstitute {
        require(_sha256Hash != bytes32(0), "Invalid hash");
        require(certificates[_sha256Hash].issuedAt == 0, "Certificate already exists");
        require(!defectiveHashes[_sha256Hash], "Hash marked defective");

        certificates[_sha256Hash] = CertificateRecord({
            sha256Hash: _sha256Hash,
            ipfsCid: _ipfsCid,
            issuer: msg.sender,
            studentWallet: _studentWallet,
            issuedAt: block.timestamp,
            isDefective: false,
            replacedByHash: bytes32(0),
            signature: _signature
        });

        emit CertificateAdded(_sha256Hash, _ipfsCid, msg.sender, _studentWallet);
    }

    /// @notice Mark a defective certificate invalid and anchor the corrected replacement (Section III-F)
    function correctCertificate(
        bytes32 _oldHash,
        bytes32 _newHash,
        string calldata _newIpfsCid,
        bytes calldata _newSignature,
        string calldata _reason
    ) external onlyTrustedInstitute {
        CertificateRecord storage oldCert = certificates[_oldHash];
        require(oldCert.issuedAt != 0, "Old certificate not found");
        require(oldCert.issuer == msg.sender, "Only original issuer can correct");
        require(!oldCert.isDefective, "Already marked defective");
        require(_newHash != bytes32(0) && certificates[_newHash].issuedAt == 0, "Invalid new hash");

        oldCert.isDefective = true;
        oldCert.replacedByHash = _newHash;
        defectiveHashes[_oldHash] = true;

        certificates[_newHash] = CertificateRecord({
            sha256Hash: _newHash,
            ipfsCid: _newIpfsCid,
            issuer: msg.sender,
            studentWallet: oldCert.studentWallet,
            issuedAt: block.timestamp,
            isDefective: false,
            replacedByHash: bytes32(0),
            signature: _newSignature
        });

        emit CertificateCorrected(_oldHash, _newHash, msg.sender, _reason);
    }

    /// @notice Revoke a certificate on-chain
    function revokeCertificate(bytes32 _sha256Hash, string calldata _reason) external onlyTrustedInstitute {
        CertificateRecord storage cert = certificates[_sha256Hash];
        require(cert.issuedAt != 0, "Certificate not found");
        require(cert.issuer == msg.sender, "Only original issuer can revoke");
        require(!cert.isDefective, "Already revoked/defective");

        cert.isDefective = true;
        defectiveHashes[_sha256Hash] = true;

        emit CertificateRevoked(_sha256Hash, msg.sender, _reason);
    }

    /// @notice Verify certificate status on-chain (VerifyCertificate)
    function verifyCertificate(bytes32 _sha256Hash)
        external
        view
        returns (
            bool isValid,
            bool isDefective,
            string memory ipfsCid,
            address issuer,
            uint256 issuedAt,
            bytes32 replacedByHash
        )
    {
        CertificateRecord memory cert = certificates[_sha256Hash];
        if (cert.issuedAt == 0) {
            return (false, false, "", address(0), 0, bytes32(0));
        }
        bool active = !cert.isDefective && !defectiveHashes[_sha256Hash] && institutes[cert.issuer].isTrusted;
        return (active, cert.isDefective, cert.ipfsCid, cert.issuer, cert.issuedAt, cert.replacedByHash);
    }

    function getTrustedInstituteCount() external view returns (uint256) {
        return trustedInstituteList.length;
    }
}
