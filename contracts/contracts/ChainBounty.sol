// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IReputationSBT {
    function syncReputation(
        address hunter,
        uint256 reward,
        uint32 severityScore,
        string calldata metadataURI
    ) external;
}

contract ChainBounty is AccessControl, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // Roles
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");

    // Constants
    uint16 public constant MAX_FEE_BPS = 500; // 5%

    // Enums
    enum BountyStatus {
        Active,
        Paused,
        Closed
    }

    enum ReportStatus {
        Pending,
        Accepted,
        Rejected,
        Disputed,
        Resolved
    }

    enum Severity {
        Info,
        Low,
        Medium,
        High,
        Critical
    }

    // Structs
    struct Bounty {
        uint256 id;
        address owner;
        IERC20 token;
        uint256 totalDeposited;
        uint256 remainingFunds;
        uint256 minStake;
        uint256 deadline;
        uint256 reviewWindow;
        string metadataURI;
        BountyStatus status;
    }

    struct Report {
        uint256 id;
        uint256 bountyId;
        address reporter;
        Severity severityGuess;
        ReportStatus status;
        string metadataURI;
        string reviewNotesURI;
        uint256 submittedAt;
        uint256 stake;
        uint256 rewardPaid;
    }

    struct CreateBountyInput {
        address token;
        uint256 minStake;
        uint256 deadline;
        uint256 reviewWindow;
        string metadataURI;
    }

    struct SubmitReportInput {
        uint256 bountyId;
        Severity severityGuess;
        string metadataURI;
    }

    // Storage
    uint256 public nextBountyId = 1;
    uint256 public nextReportId = 1;

    mapping(uint256 => Bounty) public bounties;
    mapping(uint256 => Report) public reports;
    mapping(uint256 => uint256[]) private _reportsByBounty;

    uint16 public protocolFeeBps = 200;
    address public feeRecipient;
    address public reputationSBT;

    // Events
    event BountyCreated(uint256 indexed bountyId, address indexed owner, address token, uint256 amount);
    event BountyFunded(uint256 indexed bountyId, uint256 amount);
    event BountyStatusChanged(uint256 indexed bountyId, BountyStatus status);
    event ReportSubmitted(uint256 indexed bountyId, uint256 indexed reportId, address indexed reporter);
    event ReportAccepted(
        uint256 indexed bountyId,
        uint256 indexed reportId,
        uint256 payout,
        Severity finalSeverity
    );
    event ReportRejected(uint256 indexed bountyId, uint256 indexed reportId, uint256 stakeRefunded, uint256 stakeSlashed);
    event ReportEscalated(uint256 indexed bountyId, uint256 indexed reportId);
    event ReportResolved(uint256 indexed bountyId, uint256 indexed reportId, bool hunterWins);
    event ProtocolFeeUpdated(uint16 newFeeBps);
    event FeeRecipientUpdated(address newRecipient);
    event ReputationContractUpdated(address reputationContract);

    constructor(address admin, address feeRecipient_) {
        require(admin != address(0), "admin required");
        require(feeRecipient_ != address(0), "fee recipient required");
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(OPERATOR_ROLE, admin);
        feeRecipient = feeRecipient_;
    }

    // ----------- Bounty lifecycle -----------

    function createBounty(CreateBountyInput calldata input, uint256 fundingAmount) external returns (uint256) {
        require(input.token != address(0), "token required");
        require(bytes(input.metadataURI).length > 0, "metadata required");
        require(input.minStake > 0, "minStake > 0");
        require(input.deadline > block.timestamp, "deadline in past");
        require(input.reviewWindow >= 1 days, "review window too short");

        uint256 bountyId = nextBountyId++;
        Bounty storage bounty = bounties[bountyId];
        bounty.id = bountyId;
        bounty.owner = msg.sender;
        bounty.token = IERC20(input.token);
        bounty.minStake = input.minStake;
        bounty.deadline = input.deadline;
        bounty.reviewWindow = input.reviewWindow;
        bounty.metadataURI = input.metadataURI;
        bounty.status = BountyStatus.Active;

        if (fundingAmount > 0) {
            bounty.totalDeposited = fundingAmount;
            bounty.remainingFunds = fundingAmount;
            IERC20(input.token).safeTransferFrom(msg.sender, address(this), fundingAmount);
        }

        emit BountyCreated(bountyId, msg.sender, input.token, fundingAmount);
        return bountyId;
    }

    function fundBounty(uint256 bountyId, uint256 amount) external {
        Bounty storage bounty = _requireBountyOwner(bountyId);
        require(amount > 0, "amount=0");
        require(bounty.status != BountyStatus.Closed, "bounty closed");
        bounty.totalDeposited += amount;
        bounty.remainingFunds += amount;
        bounty.token.safeTransferFrom(msg.sender, address(this), amount);
        emit BountyFunded(bountyId, amount);
    }

    function updateBountyStatus(uint256 bountyId, BountyStatus status) external {
        Bounty storage bounty = _requireBountyOwner(bountyId);
        bounty.status = status;
        emit BountyStatusChanged(bountyId, status);
    }

    function withdrawRemaining(uint256 bountyId, uint256 amount, address recipient) external {
        require(recipient != address(0), "recipient required");
        Bounty storage bounty = _requireBountyOwner(bountyId);
        require(bounty.status == BountyStatus.Closed, "close bounty first");
        require(amount <= bounty.remainingFunds, "exceeds balance");
        bounty.remainingFunds -= amount;
        bounty.token.safeTransfer(recipient, amount);
    }

    // ----------- Reports -----------

    function submitReport(SubmitReportInput calldata input, uint256 stakeAmount) external returns (uint256) {
        Bounty storage bounty = _requireActiveBounty(input.bountyId);
        require(block.timestamp <= bounty.deadline, "bounty ended");
        require(stakeAmount == bounty.minStake, "invalid stake");
        require(bytes(input.metadataURI).length > 0, "metadata required");

        bounty.token.safeTransferFrom(msg.sender, address(this), stakeAmount);

        uint256 reportId = nextReportId++;
        Report storage report = reports[reportId];
        report.id = reportId;
        report.bountyId = input.bountyId;
        report.reporter = msg.sender;
        report.severityGuess = input.severityGuess;
        report.metadataURI = input.metadataURI;
        report.status = ReportStatus.Pending;
        report.submittedAt = block.timestamp;
        report.stake = stakeAmount;

        _reportsByBounty[input.bountyId].push(reportId);

        emit ReportSubmitted(input.bountyId, reportId, msg.sender);
        return reportId;
    }

    function acceptReport(
        uint256 reportId,
        uint256 payoutAmount,
        Severity finalSeverity,
        string calldata reviewURI,
        string calldata reputationURI
    ) external nonReentrant {
        Report storage report = reports[reportId];
        require(report.reporter != address(0), "report missing");
        Bounty storage bounty = _requireBountyOwner(report.bountyId);
        require(report.status == ReportStatus.Pending || report.status == ReportStatus.Disputed, "not actionable");
        require(payoutAmount <= bounty.remainingFunds, "insufficient bounty");
        require(payoutAmount > 0, "payout=0");

        uint256 fee = (payoutAmount * protocolFeeBps) / 10_000;
        uint256 hunterAmount = payoutAmount - fee;
        bounty.remainingFunds -= payoutAmount;

        report.status = ReportStatus.Accepted;
        report.reviewNotesURI = reviewURI;
        report.rewardPaid = payoutAmount;
        report.severityGuess = finalSeverity;

        bounty.token.safeTransfer(report.reporter, hunterAmount);
        if (fee > 0) {
            bounty.token.safeTransfer(feeRecipient, fee);
        }
        _refundStake(report, bounty);

        emit ReportAccepted(report.bountyId, reportId, payoutAmount, finalSeverity);

        if (reputationSBT != address(0) && bytes(reputationURI).length > 0) {
            IReputationSBT(reputationSBT).syncReputation(
                report.reporter,
                payoutAmount,
                uint32(uint8(finalSeverity)),
                reputationURI
            );
        }
    }

    function rejectReport(
        uint256 reportId,
        uint16 slashStakeBps,
        string calldata reviewURI
    ) external nonReentrant {
        Report storage report = reports[reportId];
        require(report.reporter != address(0), "report missing");
        Bounty storage bounty = _requireBountyOwner(report.bountyId);
        require(report.status == ReportStatus.Pending || report.status == ReportStatus.Disputed, "not actionable");
        require(slashStakeBps <= 10_000, "bps>100%");

        report.status = ReportStatus.Rejected;
        report.reviewNotesURI = reviewURI;

        uint256 slashAmount = (report.stake * slashStakeBps) / 10_000;
        uint256 refund = report.stake - slashAmount;
        report.stake = 0;

        if (slashAmount > 0) {
            bounty.token.safeTransfer(bounty.owner, slashAmount);
        }
        if (refund > 0) {
            bounty.token.safeTransfer(report.reporter, refund);
        }

        emit ReportRejected(report.bountyId, reportId, refund, slashAmount);
    }

    function escalateReport(uint256 reportId) external {
        Report storage report = reports[reportId];
        require(report.reporter != address(0), "report missing");
        Bounty storage bounty = bounties[report.bountyId];
        require(report.reporter == msg.sender, "not reporter");
        require(report.status == ReportStatus.Pending, "wrong status");
        require(block.timestamp > report.submittedAt + bounty.reviewWindow, "review active");

        report.status = ReportStatus.Disputed;
        emit ReportEscalated(report.bountyId, reportId);
    }

    function resolveDispute(
        uint256 reportId,
        bool hunterWins,
        uint256 payoutAmount,
        Severity finalSeverity,
        string calldata reviewURI,
        string calldata reputationURI
    ) external onlyRole(OPERATOR_ROLE) {
        Report storage report = reports[reportId];
        require(report.reporter != address(0), "report missing");
        require(report.status == ReportStatus.Disputed, "not disputed");
        if (hunterWins) {
            _acceptFromAdmin(reportId, payoutAmount, finalSeverity, reviewURI, reputationURI);
        } else {
            _rejectFromAdmin(reportId, reviewURI);
        }
        emit ReportResolved(report.bountyId, reportId, hunterWins);
    }

    // ----------- Protocol admin -----------

    function setProtocolFeeBps(uint16 newFee) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newFee <= MAX_FEE_BPS, "fee too high");
        protocolFeeBps = newFee;
        emit ProtocolFeeUpdated(newFee);
    }

    function setFeeRecipient(address newRecipient) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newRecipient != address(0), "zero address");
        feeRecipient = newRecipient;
        emit FeeRecipientUpdated(newRecipient);
    }

    function setReputationContract(address reputationContract) external onlyRole(DEFAULT_ADMIN_ROLE) {
        reputationSBT = reputationContract;
        emit ReputationContractUpdated(reputationContract);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    // ----------- Views -----------

    function reportsOfBounty(uint256 bountyId) external view returns (uint256[] memory) {
        return _reportsByBounty[bountyId];
    }

    // ----------- Internal helpers -----------

    function _requireBountyOwner(uint256 bountyId) internal view returns (Bounty storage) {
        Bounty storage bounty = bounties[bountyId];
        require(bounty.owner != address(0), "bounty missing");
        require(bounty.owner == msg.sender, "not owner");
        return bounty;
    }

    function _requireActiveBounty(uint256 bountyId) internal view returns (Bounty storage) {
        Bounty storage bounty = bounties[bountyId];
        require(bounty.owner != address(0), "bounty missing");
        require(bounty.status == BountyStatus.Active, "inactive bounty");
        return bounty;
    }

    function _refundStake(Report storage report, Bounty storage bounty) internal {
        if (report.stake > 0) {
            uint256 stakeAmount = report.stake;
            report.stake = 0;
            bounty.token.safeTransfer(report.reporter, stakeAmount);
        }
    }

    function _acceptFromAdmin(
        uint256 reportId,
        uint256 payoutAmount,
        Severity finalSeverity,
        string calldata reviewURI,
        string calldata reputationURI
    ) internal {
        Report storage report = reports[reportId];
        require(report.reporter != address(0), "report missing");
        Bounty storage bounty = bounties[report.bountyId];
        require(payoutAmount <= bounty.remainingFunds, "insufficient bounty");
        require(payoutAmount > 0, "payout=0");

        uint256 fee = (payoutAmount * protocolFeeBps) / 10_000;
        uint256 hunterAmount = payoutAmount - fee;
        bounty.remainingFunds -= payoutAmount;

        report.status = ReportStatus.Accepted;
        report.reviewNotesURI = reviewURI;
        report.rewardPaid = payoutAmount;
        report.severityGuess = finalSeverity;

        bounty.token.safeTransfer(report.reporter, hunterAmount);
        if (fee > 0) {
            bounty.token.safeTransfer(feeRecipient, fee);
        }
        _refundStake(report, bounty);

        emit ReportAccepted(report.bountyId, reportId, payoutAmount, finalSeverity);

        if (reputationSBT != address(0) && bytes(reputationURI).length > 0) {
            IReputationSBT(reputationSBT).syncReputation(
                report.reporter,
                payoutAmount,
                uint32(uint8(finalSeverity)),
                reputationURI
            );
        }
    }

    function _rejectFromAdmin(uint256 reportId, string calldata reviewURI) internal {
        Report storage report = reports[reportId];
        Bounty storage bounty = bounties[report.bountyId];
        report.status = ReportStatus.Rejected;
        report.reviewNotesURI = reviewURI;
        uint256 refund = report.stake;
        report.stake = 0;
        if (refund > 0) {
            bounty.token.safeTransfer(report.reporter, refund);
        }
        emit ReportRejected(report.bountyId, reportId, refund, 0);
    }
}

