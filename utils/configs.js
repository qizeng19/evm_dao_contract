const fs = require('fs');
const { utils } = require('ethers');
const { isAddress, getAddress, formatUnits, parseUnits, parseEther } = utils;

// At this moment can not get test helper's `time` function working,
// Beacuse of the init parameters is hardcoded,
// To make this test case work, we need to adjust some parameters
// in `Membership.sol` when initializing the contract:
// votingDelay_: 0,
// votingPeriod_: 2,
// proposalThreshold_: 1,
// quorumNumerator_: 3,
// treasury_: new Treasury(1, _proposers, _executors)
module.exports.testArgs = function () {
  return [
    {
      name: 'NEXT DAO',
      symbol: 'NEXT',
    },
    {
      name: 'NEXT Share',
      symbol: 'NEXT20',
    },
    {
      /// @dev for testing purposes only
      timelockDelay: 1, // 点击queue以后需要等待多少个区块才能执行提案
      share: {
        initialSupply: parseEther('1000'),
        initialSplit: {
          members: 20,
          investors: 10,
          market: 30,
          reserved: 40,
        },
        // 提案创建 -> 等待1000个区块(votingDelay) -> 开始投票 -> 持续10000个区块(votingPeriod) -> 投票结束

        //需要满足的条件：

        //1提案者需要有至少100票的投票权
        //2总投票参与需要达到总供应量的4%
        //3投票通过还需要获得足够的赞成票

        // 提案创建：区块 59
        // 投票延迟：1000 块
        // 投票期限：10000 块

        // 计算关键时间点
        // votingStart = 59 + 1000 = 1059    // 开始投票的区块
        // votingEnd = 1059 + 10000 = 11059  // 结束投票的区块
        governor: {
          votingDelay: 1000, // 提案创建以后 过了1000个区块才能去投票
          votingPeriod: 10000, // 投票持续的时间
          //如果初始 supply 是 parseEther('1000000')（100 万枚 SHARE），4% = 40,000 SHARE。两个投资者即使一人投了 100 SHARE，也只有 200 SHARE，远远不够，所以提案会失败
          quorumNumerator: 4, //「投票总量要 ≥ 总供应量的 4%」
          // 提案门槛：需要至少100票才能创建提案
          proposalThreshold: 100,
        },
      },
      membership: {
        /// @dev: for testing purposes only
        governor: {
          votingDelay: 0,
          votingPeriod: 2,
          quorumNumerator: 3,
          proposalThreshold: 1,
        },
        enableMembershipTransfer: false,
        baseTokenURI: 'https://codefordao.org/member/',
        contractURI: 'https://codefordao.org/membership/',
      },
      investment: {
        enableInvestment: true,
        // 定义最小投资额度（单位：ETH）
        investThresholdInETH: 1,
        //表示 “每 1 SHARE 需要多少 ETH”
        investRatioInETH: parseEther('0.01'), // 注意是字符串
        investInERC20: [],
        investThresholdInERC20: [],
        investRatioInERC20: [],
      },
    },
  ];
};

module.exports.prepareNetworkConfigs = function (networks) {
  const mainnetGwei = 21;
  const currentRelay = process.env.DEFAULT_RELAY || 'infura';
  const hardhatLocalConfig = {
    hardhat: {
      initialBaseFeePerGas: 0,
    },
    localhost: {
      url: 'http://localhost:8545',
    },
  };

  // To use this feature you need to connect to an archive node.
  // At this moment it's hardcoded to alchemy archive code.
  if (process.env.FORK_MAINNET && process.env.ALCHEMY_API_KEY) {
    hardhatLocalConfig.hardhat.forking = {
      url: `https://eth-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`,
    };
  }

  return networks.reduce((acc, network) => {
    acc[network] = {
      url: relayURLs(network)[currentRelay],
      accounts: {
        mnemonic: getMnenomic(),
      },
    };

    if (network === 'mainnet') {
      acc[network].gasPrice = mainnetGwei * 1000000000;
    }

    return acc;
  }, hardhatLocalConfig);
};

function relayURLs(network) {
  return {
    infura: `https://${network}.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
  };
}

function getMnenomic() {
  const filePath = process.env.MNEMONIC_PATH || './mnemonic.txt';

  try {
    return fs.readFileSync(filePath).toString().trim();
  } catch (err) {
    return '';
  }
}
