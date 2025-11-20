## stream-example

Minimal example of ERC-20 streaming delegations:

- `src/createDelegation.ts` creates and signs a streaming delegation.
- `src/processStream.ts` reads a delegation JSON from stdin, computes the available amount, encodes `ERC20.transfer(recipient, availableAmount)`, and sends the transaction using the delegate.

The delegation is created with the following constraints:

- A streaming allowance of the ERC-20 token defined by `TOKEN_ADDRESS`
- Initial amount of 0
- Rate of 1 per second
- Starting from the current timestamp
- Expiring after 1 week


Setup
- Requirements: Node 18+, Yarn.
- Env vars in `.env`:
  - `TOKEN_ADDRESS` — ERC-20 token address (Hex).
  - `DELEGATOR_KEY` — delegator private key (Hex, 0x-prefixed).
  - `DELEGATE_KEY` — delegate private key (Hex, 0x-prefixed).
  - `RECIPIENT_KEY` — recipient private key (Hex, 0x-prefixed).
```bash
yarn install
```

Usage
```bash
# 1) Create and save a delegation
yarn create-delegation

# 2) Process the stream (transfers available amount to recipient)
yarn process-stream
```
