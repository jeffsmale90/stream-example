import {
  createCaveatEnforcerClient,
  Delegation,
} from "@metamask/smart-accounts-kit";
import { encodeFunctionData, erc20Abi } from "viem";
import {
  delegateClient,
  environment,
  publicClient,
  tokenAddress,
  recipientAddress,
  createDelegatorAccount,
} from "./config.ts";
import { encodeDelegations } from "@metamask/smart-accounts-kit/utils";

const processDelegation = async (delegation: Delegation) => {
  const caveatEnforcerClient = createCaveatEnforcerClient({
    environment,
    client: publicClient,
  });

  const { availableAmount } =
    await caveatEnforcerClient.getErc20StreamingEnforcerAvailableAmount({
      delegation,
    });

  if (availableAmount === 0n) {
    console.log("No amount available");
    return;
  }

  console.log(
    `Streaming ${availableAmount} tokens from ${delegation.delegator} to ${recipientAddress}`
  );

  const permissionsContext = encodeDelegations([delegation]);
  const { DelegationManager: delegationManager } = environment;

  const callData = encodeFunctionData({
    abi: erc20Abi,
    functionName: "transfer",
    args: [recipientAddress, availableAmount],
  });

  const hash = await delegateClient.sendTransactionWithDelegation({
    account: delegateClient.account,
    chain: publicClient.chain,
    to: tokenAddress,
    value: 0n,
    data: callData,
    delegationManager,
    permissionsContext,
  });

  await publicClient.waitForTransactionReceipt({ hash });
};

const readStdin = async (): Promise<string> => {
  return await new Promise((resolve, reject) => {
    let buffer = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      buffer += chunk;
    });
    process.stdin.on("end", () => resolve(buffer));
    process.stdin.on("error", (err) => reject(err));
  });
};

(async () => {
  try {
    const input = (await readStdin()).trim();
    if (!input) {
      console.error("No input received on stdin.");
      process.exitCode = 1;
      return;
    }

    const parsed = JSON.parse(input);

    await processDelegation(parsed);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error parsing JSON.";
    console.error("Failed to read/parse JSON from stdin:", message);
    process.exitCode = 1;
  }
})();
