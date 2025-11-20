import { createPublicClient, createWalletClient, Hex, http } from "viem";
import { sepolia } from "viem/chains";
import dotenv from "dotenv";
import {
  Implementation,
  toMetaMaskSmartAccount,
  getSmartAccountsEnvironment,
} from "@metamask/smart-accounts-kit";
import { privateKeyToAccount, privateKeyToAddress } from "viem/accounts";
import { erc7710WalletActions } from "@metamask/smart-accounts-kit/actions";

dotenv.config({
  quiet: true,
});

export const chain = sepolia;
export const environment = getSmartAccountsEnvironment(chain.id);

export const publicClient = createPublicClient({
  chain,
  transport: http(),
});

const createSmartAccountFromKey = (key: Hex) => {
  const account = privateKeyToAccount(key);

  return toMetaMaskSmartAccount({
    client: publicClient,
    implementation: Implementation.Hybrid,
    deployParams: [account.address, [], [], []],
    deploySalt: "0x",
    signer: { account },
  });
};

export const tokenAddress = process.env.TOKEN_ADDRESS as Hex;

const delegatorKey = process.env.DELEGATOR_KEY as Hex;
const delegateKey = process.env.DELEGATE_KEY as Hex;
const recipientKey = process.env.RECIPIENT_KEY as Hex;

export const createDelegatorAccount = () =>
  createSmartAccountFromKey(delegatorKey);

export const delegateClient = createWalletClient({
  account: privateKeyToAccount(delegateKey),
  transport: http(),
  chain,
}).extend(erc7710WalletActions());

export const recipientAddress = privateKeyToAddress(recipientKey);
