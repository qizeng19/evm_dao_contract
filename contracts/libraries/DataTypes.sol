//SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

library DataTypes {
    // Basic token settings
    struct BaseToken {
        string name;
        string symbol;
    }

    // Governance and voting-related settings
    struct GovernorSettings {
        uint256 votingDelay; // 提案创建后到可以开始投票的延迟区块数, 给社区足够时间了解和讨论提案
        uint256 votingPeriod; // 投票持续的区块数
        uint256 quorumNumerator; // 提案通过所需的最小投票率（以百分比表示）
        uint256 proposalThreshold; // 所需的最小投票权重, 防止垃圾 比如  100 表示 需要持有100个投票权才能发起提案
    }

    // Whether to allow DAO's vault to support funding with eth or erc20 token
    struct InvestmentSettings {
        /**
        是否允许投资
        */
        bool enableInvestment;
        /**
        ETH 投资最低金额
        */
        uint256 investThresholdInETH;
        /**
        ETH 兑换 Share 的比率
        */
        uint256 investRatioInETH;
        /**
        支持的 ERC20 代币地址数组
        */
        address[] investInERC20;
        /**
        各 ERC20 代币投资最低金额
        */
        uint256[] investThresholdInERC20;
        /**
        各 ERC20 代币兑换 Share 的比率
        */
        uint256[] investRatioInERC20;
    }

    // DAO's shareholding setting
    // @notice: [0:100] is the range of the percentage of the total supply
    struct ShareSplit {
        uint8 members;
        uint8 investors;
        uint8 market;
        uint8 reserved;
    }

    struct ShareSettings {
        GovernorSettings governor;
        uint256 initialSupply;
        ShareSplit initialSplit;
    }

    struct MembershipSettings {
        GovernorSettings governor;
        bool enableMembershipTransfer;
        string baseTokenURI;
        // OpenSea contract URI, See https://docs.opensea.io/docs/contract-level-metadata
        string contractURI;
    }

    // DAO Global Settings Entry
    struct DAOSettings {
        uint256 timelockDelay;
        ShareSettings share;
        MembershipSettings membership;
        InvestmentSettings investment;
    }

    // Module related datatypes
    enum ProposalStatus {
        Pending,
        Scheduled,
        Executed
    }

    // Multi-signature governance proposal used by the core module
    struct MicroProposal {
        ProposalStatus status;
        uint256 confirmations;
        address[] targets;
        uint256[] values;
        bytes[] calldatas;
        string description;
        bytes32 referId;
    }

    // The pull payment structure supported by the module
    struct ModulePayment {
        bool approved;
        uint256 eth;
        mapping(address => uint256) erc20;
        uint256 expiredAt;
    }
}
