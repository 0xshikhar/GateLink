// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MockProtocol {
    uint256 public lastAmount;
    address public lastCaller;
    uint256 public lastValue;
    bytes4 public lastSelector;

    event Executed(address indexed caller, uint256 amount, uint256 value, bytes4 selector);

    function execute(uint256 amount) external payable returns (uint256) {
        lastAmount = amount;
        lastCaller = msg.sender;
        lastValue = msg.value;
        lastSelector = msg.sig;
        emit Executed(msg.sender, amount, msg.value, msg.sig);
        return amount;
    }
}

