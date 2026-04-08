// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract DelegationRegistry is Ownable {
    struct DelegationPolicy {
        address owner;
        address agentWallet;
        address[] tokenAllowlist;
        address[] protocolAllowlist;
        bytes4[] allowedActions;
        uint256 maxAmountPerTx;
        uint256 dailySpendCap;
        uint256 currentDaySpend;
        uint256 lastResetDay;
        uint256 validUntil;
        bool subDelegationAllowed;
        bool active;
        bool exists;
    }

    struct PolicyConfig {
        address agentWallet;
        address[] tokenAllowlist;
        address[] protocolAllowlist;
        bytes4[] allowedActions;
        uint256 maxAmountPerTx;
        uint256 dailySpendCap;
        uint256 validUntil;
        bool subDelegationAllowed;
    }

    error ZeroAddress();
    error EmptyAllowlist();
    error PolicyNotFound();
    error PolicyInactive();
    error PolicyExpired();
    error NotPolicyOwner();
    error NotPolicyGate();
    error InvalidAmount();
    error TokenNotAllowed();
    error ProtocolNotAllowed();
    error ActionNotAllowed();
    error SpendLimitExceeded(uint256 remainingDailyAllowance, uint256 remainingTxAllowance);

    event PolicyCreated(address indexed owner, address indexed agentWallet, bytes32 indexed policyId);
    event PolicyUpdated(address indexed owner, address indexed agentWallet, bytes32 indexed policyId);
    event PolicyPaused(address indexed owner, address indexed agentWallet, bytes32 indexed policyId);
    event PolicyRevoked(address indexed owner, address indexed agentWallet, bytes32 indexed policyId);
    event ActionValidated(address indexed agentWallet, bytes32 indexed actionHash, uint256 amount);
    event ActionBlocked(address indexed agentWallet, bytes32 indexed actionHash, string reason);
    event DailyCapReset(address indexed agentWallet, uint256 newDaySpend);
    event PolicyGateUpdated(address indexed previousGate, address indexed newGate);

    mapping(address => DelegationPolicy) private _policies;
    address public policyGate;

    constructor() Ownable(msg.sender) {}

    modifier onlyPolicyOwner(address agentWallet) {
        DelegationPolicy storage policy = _requireExistingPolicy(agentWallet);
        if (policy.owner != msg.sender) revert NotPolicyOwner();
        _;
    }

    modifier onlyPolicyGate() {
        if (msg.sender != policyGate) revert NotPolicyGate();
        _;
    }

    function setPolicyGate(address gate) external onlyOwner {
        if (gate == address(0)) revert ZeroAddress();
        address previousGate = policyGate;
        policyGate = gate;
        emit PolicyGateUpdated(previousGate, gate);
    }

    function createPolicy(PolicyConfig calldata config) external returns (bytes32 policyId) {
        _validatePolicyConfig(config);
        DelegationPolicy storage policy = _policies[config.agentWallet];
        if (policy.exists && policy.active) revert PolicyInactive();

        _writePolicy(policy, msg.sender, config);
        policy.active = true;
        policy.exists = true;
        policy.currentDaySpend = 0;
        policy.lastResetDay = block.timestamp / 1 days;

        policyId = _policyId(msg.sender, config.agentWallet);
        emit PolicyCreated(msg.sender, config.agentWallet, policyId);
    }

    function updatePolicy(PolicyConfig calldata config) external onlyPolicyOwner(config.agentWallet) returns (bytes32 policyId) {
        _validatePolicyConfig(config);
        DelegationPolicy storage policy = _policies[config.agentWallet];
        if (!policy.exists) revert PolicyNotFound();

        _writePolicy(policy, msg.sender, config);
        policy.active = true;
        policy.exists = true;

        policyId = _policyId(msg.sender, config.agentWallet);
        emit PolicyUpdated(msg.sender, config.agentWallet, policyId);
    }

    function pausePolicy(address agentWallet) external onlyPolicyOwner(agentWallet) {
        DelegationPolicy storage policy = _requireActivePolicy(agentWallet);
        policy.active = false;
        emit PolicyPaused(msg.sender, agentWallet, _policyId(policy.owner, agentWallet));
    }

    function revokePolicy(address agentWallet) external onlyPolicyOwner(agentWallet) {
        DelegationPolicy storage policy = _requireExistingPolicy(agentWallet);
        policy.active = false;
        emit PolicyRevoked(msg.sender, agentWallet, _policyId(policy.owner, agentWallet));
    }

    function getPolicy(address agentWallet) external view returns (DelegationPolicy memory policy) {
        DelegationPolicy storage stored = _requireExistingPolicy(agentWallet);
        return stored;
    }

    function hasPolicy(address agentWallet) external view returns (bool) {
        return _policies[agentWallet].exists;
    }

    function getRemainingAllowance(address agentWallet) external view returns (uint256 dailyAllowance, uint256 txAllowance) {
        DelegationPolicy storage policy = _requireExistingPolicy(agentWallet);
        (dailyAllowance, txAllowance) = _allowanceSnapshot(policy, policy.currentDaySpend, block.timestamp);
    }

    function validateAction(
        address agentWallet,
        address token,
        address target,
        bytes4 actionSelector,
        uint256 amount
    ) external view returns (bool approved, string memory reason, uint256 remainingDailyAllowance, uint256 remainingTxAllowance) {
        DelegationPolicy storage policy = _policies[agentWallet];
        if (!policy.exists) {
            return (false, "Policy not found", 0, 0);
        }
        return _evaluateAction(policy, token, target, actionSelector, amount, policy.currentDaySpend, block.timestamp);
    }

    function commitAction(
        address agentWallet,
        address token,
        address target,
        bytes4 actionSelector,
        uint256 amount
    ) external onlyPolicyGate returns (bytes32 actionHash) {
        DelegationPolicy storage policy = _requireExistingPolicy(agentWallet);
        (bool approved, string memory reason,,) = _evaluateAction(policy, token, target, actionSelector, amount, policy.currentDaySpend, block.timestamp);
        actionHash = _actionHash(agentWallet, token, target, actionSelector, amount);

        if (!approved) {
            emit ActionBlocked(agentWallet, actionHash, reason);
            revert(reason);
        }

        uint256 currentDay = block.timestamp / 1 days;
        if (policy.lastResetDay != currentDay) {
            policy.currentDaySpend = 0;
            policy.lastResetDay = currentDay;
            emit DailyCapReset(agentWallet, 0);
        }

        policy.currentDaySpend += amount;
        emit ActionValidated(agentWallet, actionHash, amount);
    }

    function _requireExistingPolicy(address agentWallet) internal view returns (DelegationPolicy storage policy) {
        policy = _policies[agentWallet];
        if (!policy.exists) revert PolicyNotFound();
    }

    function _requireActivePolicy(address agentWallet) internal view returns (DelegationPolicy storage policy) {
        policy = _requireExistingPolicy(agentWallet);
        if (!policy.active) revert PolicyInactive();
    }

    function _validatePolicyConfig(PolicyConfig calldata config) internal pure {
        if (config.agentWallet == address(0)) revert ZeroAddress();
        if (config.tokenAllowlist.length == 0 || config.protocolAllowlist.length == 0 || config.allowedActions.length == 0) {
            revert EmptyAllowlist();
        }
        if (config.maxAmountPerTx == 0 || config.dailySpendCap == 0) revert InvalidAmount();
        if (config.maxAmountPerTx > config.dailySpendCap) revert InvalidAmount();
        if (config.validUntil == 0) revert InvalidAmount();
    }

    function _writePolicy(
        DelegationPolicy storage policy,
        address owner_,
        PolicyConfig calldata config
    ) internal {
        policy.owner = owner_;
        policy.agentWallet = config.agentWallet;
        policy.maxAmountPerTx = config.maxAmountPerTx;
        policy.dailySpendCap = config.dailySpendCap;
        policy.validUntil = config.validUntil;
        policy.subDelegationAllowed = config.subDelegationAllowed;

        delete policy.tokenAllowlist;
        for (uint256 i = 0; i < config.tokenAllowlist.length; i++) {
            policy.tokenAllowlist.push(config.tokenAllowlist[i]);
        }

        delete policy.protocolAllowlist;
        for (uint256 i = 0; i < config.protocolAllowlist.length; i++) {
            policy.protocolAllowlist.push(config.protocolAllowlist[i]);
        }

        delete policy.allowedActions;
        for (uint256 i = 0; i < config.allowedActions.length; i++) {
            policy.allowedActions.push(config.allowedActions[i]);
        }
    }

    function _evaluateAction(
        DelegationPolicy storage policy,
        address token,
        address target,
        bytes4 actionSelector,
        uint256 amount,
        uint256 currentSpend,
        uint256 timestamp
    )
        internal
        view
        returns (bool approved, string memory reason, uint256 remainingDailyAllowance, uint256 remainingTxAllowance)
    {
        if (!policy.active) {
            return (false, "Policy inactive", 0, 0);
        }
        if (timestamp > policy.validUntil) {
            return (false, "Policy expired", 0, 0);
        }
        if (amount == 0) revert InvalidAmount();
        if (amount > policy.maxAmountPerTx) {
            return (false, "Per-transaction limit exceeded", _dailyRemaining(policy, currentSpend, timestamp), 0);
        }

        if (!_containsAddress(policy.tokenAllowlist, token)) {
            return (false, "Token not allowlisted", _dailyRemaining(policy, currentSpend, timestamp), policy.maxAmountPerTx - amount);
        }

        if (!_containsAddress(policy.protocolAllowlist, target)) {
            return (false, "Protocol not allowlisted", _dailyRemaining(policy, currentSpend, timestamp), policy.maxAmountPerTx - amount);
        }

        if (!_containsSelector(policy.allowedActions, actionSelector)) {
            return (false, "Action not allowlisted", _dailyRemaining(policy, currentSpend, timestamp), policy.maxAmountPerTx - amount);
        }

        uint256 daySpend = currentSpend;
        uint256 currentDay = timestamp / 1 days;
        if (policy.lastResetDay != currentDay) {
            daySpend = 0;
        }

        if (daySpend + amount > policy.dailySpendCap) {
            return (false, "Daily spend cap exceeded", policy.dailySpendCap - daySpend, policy.maxAmountPerTx - amount);
        }

        return (
            true,
            "Approved",
            policy.dailySpendCap - (daySpend + amount),
            policy.maxAmountPerTx - amount
        );
    }

    function _allowanceSnapshot(
        DelegationPolicy storage policy,
        uint256 currentSpend,
        uint256 timestamp
    ) internal view returns (uint256 dailyAllowance, uint256 txAllowance) {
        uint256 daySpend = currentSpend;
        if (policy.lastResetDay != timestamp / 1 days) {
            daySpend = 0;
        }
        dailyAllowance = policy.dailySpendCap - daySpend;
        txAllowance = policy.maxAmountPerTx;
    }

    function _containsAddress(address[] storage items, address candidate) internal view returns (bool) {
        for (uint256 i = 0; i < items.length; i++) {
            if (items[i] == candidate) return true;
        }
        return false;
    }

    function _containsSelector(bytes4[] storage items, bytes4 candidate) internal view returns (bool) {
        for (uint256 i = 0; i < items.length; i++) {
            if (items[i] == candidate) return true;
        }
        return false;
    }

    function _policyId(address owner_, address agentWallet) internal view returns (bytes32) {
        return keccak256(abi.encode(owner_, agentWallet, address(this), block.chainid));
    }

    function _dailyRemaining(
        DelegationPolicy storage policy,
        uint256 currentSpend,
        uint256 timestamp
    ) internal view returns (uint256) {
        uint256 daySpend = currentSpend;
        if (policy.lastResetDay != timestamp / 1 days) {
            daySpend = 0;
        }
        if (policy.dailySpendCap <= daySpend) {
            return 0;
        }
        return policy.dailySpendCap - daySpend;
    }

    function _actionHash(
        address agentWallet,
        address token,
        address target,
        bytes4 actionSelector,
        uint256 amount
    ) internal view returns (bytes32) {
        return keccak256(abi.encode(agentWallet, token, target, actionSelector, amount, block.chainid, address(this)));
    }
}
