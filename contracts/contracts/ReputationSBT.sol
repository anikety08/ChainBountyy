// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title ReputationSBT
 * @notice Non-transferable NFT representing a whitehat's on-chain CV.
 *         Minted and updated exclusively by the ChainBounty protocol contract.
 */
contract ReputationSBT is ERC721URIStorage, AccessControl {
    using Strings for uint256;

    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    struct Reputation {
        uint64 acceptedReports;
        uint128 totalRewards;
        uint32 highestSeverity;
    }

    uint256 private _nextTokenId = 1;

    mapping(address => uint256) private _tokenOf;
    mapping(address => Reputation) public reputationByHunter;

    event ReputationSynced(
        address indexed hunter,
        uint64 totalAccepted,
        uint128 totalRewards,
        uint32 highestSeverity,
        string tokenURI
    );

    constructor(address admin) ERC721("ChainBounty Reputation", "CBR") {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
    }

    /**
     * @dev Updates (or mints) the hunter's soulbound token.
     */
    function syncReputation(
        address hunter,
        uint256 reward,
        uint32 severityScore,
        string calldata metadataURI
    ) external onlyRole(MINTER_ROLE) {
        Reputation storage rep = reputationByHunter[hunter];
        rep.acceptedReports += 1;
        rep.totalRewards += uint128(reward);
        if (severityScore > rep.highestSeverity) {
            rep.highestSeverity = severityScore;
        }

        uint256 tokenId = _tokenOf[hunter];
        if (tokenId == 0) {
            tokenId = _nextTokenId++;
            _tokenOf[hunter] = tokenId;
            _safeMint(hunter, tokenId);
        }

        _setTokenURI(tokenId, metadataURI);

        emit ReputationSynced(
            hunter,
            rep.acceptedReports,
            rep.totalRewards,
            rep.highestSeverity,
            metadataURI
        );
    }

    function tokenOf(address hunter) external view returns (uint256) {
        return _tokenOf[hunter];
    }

    /**
     * @dev Soul-bound enforcement: disable transfers except mint/burn.
     */
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert("Soulbound: no transfers");
        }
        return super._update(to, tokenId, auth);
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(AccessControl, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}

