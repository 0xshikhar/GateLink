// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/Address.sol";

import "./DelegationRegistry.sol";

contract PolicyGate {
    using Address for address;

    DelegationRegistry public immutable registry;

    error PolicyDenied(string reason);
    error CallFailed(bytes returndata);

    event ExecutionRouted(
        address indexed agentWallet,
        address indexed token,
        address indexed target,
        bytes4 actionSelector,
        uint256 amount
    );

    constructor(address registryAddress) {
        if (registryAddress == address(0)) revert DelegationRegistry.ZeroAddress();
        registry = DelegationRegistry(registryAddress);
    }

    function executeIfAllowed(
        address agentWallet,
        address token,
        address target,
        bytes calldata data,
        uint256 amount
    ) external payable returns (bytes memory result) {
        bytes4 selector;
        if (data.length >= 4) {
            assembly {
                selector := calldataload(data.offset)
            }
        }
        (bool approved, string memory reason,,) = registry.validateAction(agentWallet, token, target, selector, amount);
        if (!approved) revert PolicyDenied(reason);

        (bool success, bytes memory returndata) = target.call{value: msg.value}(data);
        if (!success) revert CallFailed(returndata);

        registry.commitAction(agentWallet, token, target, selector, amount);
        emit ExecutionRouted(agentWallet, token, target, selector, amount);
        return returndata;
    }
}
