import { maxUint256 } from "viem";
import {
  createDelegatorAccount,
  delegateClient,
  tokenAddress,
  environment,
  publicClient,
} from "./config.ts";
import { createDelegation } from "@metamask/smart-accounts-kit";

const DAY_IN_SECONDS = 24 * 60 * 60;

const createStreamingDelegation = async () => {
  const delegatorAccount = await createDelegatorAccount();

  const isDeployed = await delegatorAccount.isDeployed();
  if (!isDeployed) {
    const { factory, factoryData } = await delegatorAccount.getFactoryArgs();

    const deployHash = await delegateClient.sendTransaction({
      to: factory,
      data: factoryData,
      value: 0n,
    });

    await publicClient.waitForTransactionReceipt({ hash: deployHash });
  }

  const startTime = Math.floor(Date.now() / 1000);

  const unsignedDelegation = createDelegation({
    from: delegatorAccount.address,
    to: delegateClient.account.address,
    environment,
    scope: {
      type: "erc20Streaming",
      tokenAddress,
      initialAmount: 0n,
      maxAmount: maxUint256,
      amountPerSecond: 1n,
      startTime,
    },
    caveats: [
      {
        type: "timestamp",
        afterThreshold: 0,
        beforeThreshold: startTime + 7 * DAY_IN_SECONDS,
      },
    ],
  });

  const signature = await delegatorAccount.signDelegation({
    delegation: unsignedDelegation,
  });

  return {
    ...unsignedDelegation,
    signature,
  };
};

createStreamingDelegation()
  .then((delegation) => JSON.stringify(delegation))
  .then(console.log)
  .catch(console.error);
