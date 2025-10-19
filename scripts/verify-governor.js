const { ethers } = require('hardhat');

async function main() {
  const governor = await ethers.getContract('ShareGovernor');

  console.log('Governor settings:');
  console.log('------------------');
  console.log('Voting Delay:', (await governor.votingDelay()).toString());
  console.log('Voting Period:', (await governor.votingPeriod()).toString());
  console.log('Proposal Threshold:', (await governor.proposalThreshold()).toString());

  // 获取部署参数
  const { testArgs } = require('../utils/configs');
  const settings = testArgs()[2].share.governor;

  console.log('\nExpected settings:');
  console.log('------------------');
  console.log('Expected Threshold:', settings.proposalThreshold);

  // 验证是否匹配
  const matches =
    (await governor.proposalThreshold()).toString() === settings.proposalThreshold.toString();
  console.log('\nThreshold matches:', matches);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
