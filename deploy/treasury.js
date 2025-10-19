const { testArgs } = require('../utils/configs');
const { roles } = require('../utils/helpers');
const { MINTER_ROLE, PAUSER_ROLE, DEFAULT_ADMIN_ROLE } = roles;

module.exports = async ({ getNamedAccounts, deployments }) => {
  const { deploy, execute } = deployments;
  const { deployer } = await getNamedAccounts();
  const share = await deployments.get('Share');
  const membership = await deployments.get('Membership');
  const settings = testArgs()[2];

  const treasury = await deploy('Treasury', {
    from: deployer,
    args: [settings.timelockDelay, membership.address, share.address, settings.investment],
    log: true,
  });

  // Mint initial tokens to the treasury
  if (settings.share.initialSupply > 0) {
    // 铸造初始代币到 Treasury
    await execute(
      'Share',
      { from: deployer },
      'mint',
      treasury.address,
      settings.share.initialSupply
    );
    // 更新股份分配
    await execute('Treasury', { from: deployer }, 'updateShareSplit', settings.share.initialSplit);
  }

  // Make sure the DAO's Treasury contract controls everything
  // 将控制权从部署者转移到 Treasury：
  // 授予 Treasury 所有权限
  await execute(
    'Membership',
    { from: deployer },
    'grantRole',
    DEFAULT_ADMIN_ROLE,
    treasury.address
  );
  await execute('Share', { from: deployer }, 'grantRole', DEFAULT_ADMIN_ROLE, treasury.address);
  await execute('Share', { from: deployer }, 'grantRole', MINTER_ROLE, treasury.address);
  await execute('Share', { from: deployer }, 'grantRole', PAUSER_ROLE, treasury.address);
  await execute('Share', { from: deployer }, 'revokeRole', MINTER_ROLE, deployer);
  await execute('Share', { from: deployer }, 'revokeRole', PAUSER_ROLE, deployer);
  // 撤销部署者的所有权限
  await execute('Share', { from: deployer }, 'revokeRole', DEFAULT_ADMIN_ROLE, deployer);

  // All membership NFT is set to be non-transferable by defaulto
  // 默认禁用成员NFT转移
  if (!settings.membership.enableMembershipTransfer) {
    await execute('Membership', { from: deployer }, 'pause');
  }

  // Revoke other roles from this deployer
  await execute('Membership', { from: deployer }, 'revokeRole', PAUSER_ROLE, deployer);
};

module.exports.tags = ['Treasury'];
module.exports.dependencies = ['Share', 'Membership'];
