export type StudyTemplateScript = {
  slug: string;
  title: string;
  description: string;
  script: string;
};

export const STUDY_TEMPLATE_SCRIPTS: StudyTemplateScript[] = [
  {
    slug: "dex-swap-test-script",
    title: "DEX swap usability test script",
    description: "Remote tasks for vetted Solana users swapping on a DEX in a desktop browser.",
    script: `1. Connect the wallet you normally use for Solana swaps.
2. Find the token you want to buy and explain what cues you used.
3. Swap a small capped amount (devnet or agreed test cap) from USDC to SOL.
4. Before confirming, read the fee and price impact lines aloud.
5. Approve the transaction in your wallet and wait for completion.
6. Open the result view and say whether it matched your expectation.
7. Afterward: what would stop you from swapping again here?`,
  },
  {
    slug: "wallet-onboarding-test-script",
    title: "Wallet onboarding test script",
    description: "Tasks for connect, fund, and first sign on a Solana wallet journey.",
    script: `1. Start as a new user would (no seed phrase on camera).
2. Connect your wallet to the product.
3. Locate where to fund or receive a devnet or capped balance.
4. Complete the first transaction the product requires.
5. Narrate each wallet approval in plain language.
6. Find account or security settings without outside help.
7. Afterward: what felt risky or unclear?`,
  },
  {
    slug: "blink-test-script",
    title: "Blink and Actions test script",
    description: "Script for wallet actions opened from a Blink or action link.",
    script: `1. Open the Blink URL in your desktop browser.
2. State what you believe will happen on chain before connecting.
3. Connect your wallet when prompted.
4. Review amounts, tokens, and warnings on the confirmation screen.
5. Sign and wait for the success or error state.
6. Verify the outcome in the wallet activity view.
7. Afterward: what would make you trust this action link?`,
  },
  {
    slug: "perps-test-script",
    title: "Perps order entry test script",
    description: "Tasks for sizing, margin cues, and closing a perpetuals test position.",
    script: `1. Connect your wallet and open the trading workspace.
2. Select a market and size a small test order.
3. Read margin, fees, and liquidation warnings aloud.
4. Submit the order and confirm in your wallet.
5. Locate the open position and explain your risk in your own words.
6. Close or reduce the position using in-product controls.
7. Afterward: which risk label was hardest to understand?`,
  },
];