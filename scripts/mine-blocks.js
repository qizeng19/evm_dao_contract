const { network } = require('hardhat');
// # 启动 Hardhat 控制台
// npx hardhat console --network localhost

// npx hardhat run scripts/mine-blocks.js --network localhost
async function main() {
  const targetBlock = 11061;
  const currentBlock = await ethers.provider.getBlockNumber();
  console.log(`Current block: ${currentBlock}`);
  const blocksToMine = targetBlock - currentBlock;
  console.log(`Current block: ${currentBlock}`);
  console.log(`Mining ${blocksToMine} blocks...`);
  for (let i = 0; i < blocksToMine; i++) {
    await network.provider.send('evm_mine');
    if (i % 100 === 0) {
      console.log(`Mined ${i} blocks...`);
    }
  }

  const newBlock = await ethers.provider.getBlockNumber();
  console.log(`New block number: ${newBlock}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
