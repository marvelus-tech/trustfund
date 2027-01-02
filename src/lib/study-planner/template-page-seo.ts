import type { TemplateFaq, TemplatePageContent, TemplateSection, TemplateTaskRow } from "./template-page-content";

type SeoBlock = Omit<
  TemplatePageContent,
  "slug" | "title" | "description" | "script" | "plannerHref"
>;

const SHARED_RELATED = [
  { href: "/guides/solana-user-testing", label: "Solana user testing guide" },
  { href: "/guides/how-many-usability-testers", label: "How many testers to book" },
  { href: "/guides/find-beta-testers-solana-app", label: "Find beta testers for a Solana app" },
  { href: "/tools/study-planner", label: "Study planner" },
] as const;

export const TEMPLATE_SEO: Record<string, SeoBlock> = {
  "dex-swap-test-script": dexBlock(),
  "wallet-onboarding-test-script": walletBlock(),
  "blink-test-script": blinkBlock(),
  "perps-test-script": perpsBlock(),
};

function dexBlock(): SeoBlock {
  return {
    seoTitle: "DEX UX Audit: DeFi User Testing Script for Solana Swaps | nTrust",
    metaDescription:
      "Run a DEX UX audit with real Solana traders: remote DeFi user testing tasks for swap flows, fees, and price impact, plus a study planner handoff.",
    primaryKeyword: "DEX UX audit",
    headline: "How do you user-test a Solana DEX swap?",
    hubTeaser: "Remote swap flow script with tasks for price impact, wallet sign, and post-trade verification.",
    directAnswer:
      "Run five unmoderated remote sessions with Solana users who already swap on a DEX. Give one capped swap goal, ask them to read fees and price impact aloud before signing, and record desktop browser, screen, and voice. Tag drop-offs at token pick, review panel, and wallet approval.",
    problem:
      "Swaps look fine in internal demos because your team already knows the mint, the router, and which approval is safe. New traders hesitate at token search, misread price impact, or abandon at the wallet popup, and support tickets rarely spell out which screen caused the exit.",
    benefits: [
      "See whether vetted traders find the right market without live chat coaching.",
      "Hear the exact words they use for fees, slippage, and trust before they sign.",
      "Turn recordings into a prioritized fix list before you spend on growth.",
    ],
    recruit: [
      "Solana users who swapped on a DEX in the last month (see wallet onboarding script if you test first-time users).",
      "Desktop browser with screen share and microphone; wallet they actually trade with.",
      "Exclude team members, investors, and moderators from your own Discord.",
    ],
    sampleSize:
      "Book five vetted Solana users for one swap route. Book ten when you compare two slippage presets, routing widgets, or confirmation layouts. More rounds beat one large cohort when the UI changes quickly.",
    method:
      "Use unmoderated remote sessions: send a single start link, cap size on devnet or a small agreed mainnet amount, and ask think-aloud narration. One researcher reviews recordings asynchronously and clips friction moments for design and engineering.",
    measurements: [
      "Task success without moderator hints on connect, token pick, review, sign, and verify.",
      "Time to reach the pre-confirm review panel and whether fee lines were opened.",
      "Verbatim quotes on price impact and trust before wallet approval.",
      "Post-task: would they swap again here, with a specific reason tied to a screen.",
    ],
    mistakes: [
      "Writing tasks that name your buttons ('Click Swap now') instead of goals ('Buy SOL with USDC').",
      "Recruiting brand-new Solana users for a swap script meant for active traders.",
      "Skipping a capped amount policy so testers fear real loss and rush signatures.",
      "Only logging pass or fail without clipping the review panel behavior.",
    ],
    tasks: dexTasks(),
    sections: dexSections(),
    comparison: {
      caption: "When to use this swap script versus other methods",
      headers: ["Approach", "Best for", "Tradeoff"],
      rows: [
        ["Unmoderated remote swap script (this page)", "One production swap route on desktop", "Less probing than live interviews, faster scheduling"],
        ["Moderated swap interview", "New routing or radical layout changes", "Higher cost and facilitator skill required"],
        ["On-chain analytics only", "Live traffic after launch", "Shows drop-off, not misunderstanding at the review panel"],
        ["Community beta thread", "Early awareness", "Skews to power users; hard to compare sessions"],
      ],
    },
    faq: dexFaq(),
    relatedLinks: [
      { href: "/templates/wallet-onboarding-test-script", label: "Wallet onboarding test script" },
      { href: "/templates/perps-test-script", label: "Perps order entry script" },
      ...SHARED_RELATED,
    ],
    plannerProduct: "dex",
    plannerGoal: "swap",
    diagram: "dex_swap",
  };
}

function dexTasks(): TemplateTaskRow[] {
  return [
    { step: "Connect the wallet they normally use for Solana swaps.", watchFor: "Wrong network, extension blocked, or empty wallet chosen." },
    { step: "Find the token to buy and explain what cues they used.", watchFor: "Search misses, ticker confusion, wrong mint." },
    { step: "Swap a small capped amount (devnet or agreed test cap) from USDC to SOL.", watchFor: "Amount errors, max misuse, ignored slippage defaults." },
    { step: "Before confirming, read fee and price impact lines aloud.", watchFor: "Skipping panel, unit confusion, distrust without reasons." },
    { step: "Approve in the wallet and wait for completion.", watchFor: "Double prompts, stale simulation, leaving early." },
    { step: "Open the result view and compare to expectation.", watchFor: "Balance mismatch, weak success state." },
    { step: "Afterward: what would stop them swapping again here?", watchFor: "Vague praise; need a concrete screen or policy." },
  ];
}

function dexSections(): TemplateSection[] {
  return [
    {
      id: "why-dex",
      heading: "Why test swaps with real Solana traders?",
      paragraphs: [
        "Swap UIs fail on comprehension, not just bugs. Traders may sign while unsure which token will arrive, especially when search surfaces multiple mints or when price impact sits below the fold.",
        "A structured script keeps sessions comparable so design, growth, and risk teams review the same moments instead of debating anecdotal Discord feedback.",
      ],
    },
    {
      id: "who-recruit",
      heading: "Who should you recruit for a DEX usability study?",
      paragraphs: [
        "Match the screener to the swap skill you need. This script targets people who already swapped on Solana; use the wallet onboarding template if connect and fund are the unknowns.",
        "If you hire Solana user testers through a panel, require recent on-chain activity and wallet comfort on desktop. See the recruiting guide for community posts versus vetted panels.",
      ],
    },
    {
      id: "how-run",
      heading: "How should you run remote DEX usability sessions?",
      paragraphs: [
        "Send one link to the build or staging URL, one swap pair, and a written cap. Ask testers to narrate what they read on the review screen before every signature.",
        "Keep sessions to about fifteen minutes. Review recordings for silent scrolling and repeated wallet pops, which often precede abandonment.",
        "Use unmoderated remote sessions: send a single start link, cap size on devnet or a small agreed mainnet amount, and ask think-aloud narration. One researcher reviews recordings asynchronously and clips friction moments for design and engineering.",
      ],
    },
  ];
}

function dexFaq(): TemplateFaq[] {
  return [
    {
      question: "How many testers do I need for a DEX swap study?",
      answer:
        "Five vetted Solana users cover one swap flow for most teams. Plan ten when you compare two designs or need segments such as casual swappers versus daily traders.",
    },
    {
      question: "Can I use this script on devnet?",
      answer:
        "Yes. Tell testers the amount cap and network up front. The tasks stay the same; you are testing comprehension and flow, not mainnet liquidity.",
    },
    {
      question: "Does this replace contract audits?",
      answer:
        "No. This script is for product usability and copy clarity. Security reviews and simulations remain separate workstreams.",
    },
  ];
}

function walletBlock(): SeoBlock {
  return {
    seoTitle: "Crypto Wallet User Testing: Web3 Onboarding Script | nTrust",
    metaDescription:
      "Crypto wallet user testing script for web3 onboarding on Solana: connect, fund, first sign, and settings tasks with recruitment and study planner scope.",
    primaryKeyword: "crypto wallet user testing",
    headline: "How do you test crypto wallet onboarding?",
    hubTeaser: "Connect, fund, and first-sign tasks for Solana wallet journeys without seed phrases on camera.",
    directAnswer:
      "Run five remote sessions segmented by newcomer versus returning Solana users. Tasks cover connect, fund or receive test funds, first approval, and finding settings, with think-aloud on every wallet popup. Never record seed phrases; use devnet or capped amounts and screen plus voice capture on desktop.",
    problem:
      "Teams assume wallet extensions are familiar. In practice, connect modals, network switches, and first signing screens stack friction before users reach your product value. Onboarding copy written for insiders hides recovery and permission steps that newcomers skip.",
    benefits: [
      "Separate wallet connector issues from in-app UI issues in the same recording.",
      "Learn where funding instructions fail before you pay for traffic.",
      "Give design a repeatable script for regressions after wallet or RPC changes.",
    ],
    recruit: [
      "Segment newcomers separately from users who already have a funded Solana wallet.",
      "Desktop browser, screen and microphone; compatible wallet extension or app.",
      "No seed phrase on camera; provide devnet SOL or a capped funding path.",
    ],
    sampleSize:
      "Five participants per segment (new versus experienced) for one connect and fund path. Combine segments only after you can analyze recordings separately.",
    method:
      "Unmoderated remote tasks with think-aloud. Send the product URL and any install notes beforehand. Reviewers tag each wallet popup with success, retry, or abandon.",
    measurements: [
      "Time to successful connect and first funded balance visible.",
      "Whether testers can describe what they approved in plain language.",
      "Errors on network mismatch, missing extension, or blocked popups.",
      "Post-task confidence: would they move real funds through this flow.",
    ],
    mistakes: [
      "Testing only with teammates who already have dev wallets configured.",
      "Bundling seed backup and product tasks in one session without segmentation.",
      "Asking users to paste private keys or recovery phrases for debugging.",
      "Ignoring mobile-only users when your launch target is desktop first.",
    ],
    tasks: walletTasks(),
    sections: walletSections(),
    comparison: {
      caption: "Newcomer versus returning users in onboarding tests",
      headers: ["Segment", "Use when", "Screener focus"],
      rows: [
        ["New to Solana", "First connect and education-heavy flows", "First wallet or first few transactions"],
        ["Returning Solana user", "Connector and permission clarity", "Recent activity, existing funded wallet"],
        ["Exchange-only user", "Bridging or deposit surfaces", "CeFi experience, no self-custody yet"],
      ],
    },
    faq: walletFaq(),
    relatedLinks: [
      { href: "/templates/dex-swap-test-script", label: "DEX swap test script" },
      { href: "/templates/blink-test-script", label: "Blink action test script" },
      ...SHARED_RELATED,
    ],
    plannerProduct: "wallet",
    plannerGoal: "onboarding",
    diagram: "wallet_onboarding",
  };
}

function walletTasks(): TemplateTaskRow[] {
  return [
    { step: "Start as a new user would (no seed phrase on camera).", watchFor: "Skipped install or safety copy." },
    { step: "Connect the wallet to the product.", watchFor: "Wrong connector, deep link errors, spinner loops." },
    { step: "Locate funding or receive a devnet or capped balance.", watchFor: "Hidden faucets, unclear minimums." },
    { step: "Complete the first transaction the product requires.", watchFor: "Unexpected sign amount or missing context." },
    { step: "Narrate each wallet approval in plain language.", watchFor: "Blind signing or program ID confusion." },
    { step: "Find account or security settings without help.", watchFor: "Buried settings, no disconnect control." },
    { step: "Afterward: what felt risky or unclear?", watchFor: "Need a specific screen, not generic fear." },
  ];
}

function walletSections(): TemplateSection[] {
  return [
    {
      id: "why-onboarding",
      heading: "Why is wallet onboarding testing different from feature testing?",
      paragraphs: [
        "Half the session may live in the wallet chrome. Permissions, networks, and signing prompts are part of your onboarding whether you designed them or not.",
        "Testing with segmented newcomers shows whether your in-app tours matter or whether users never reach them.",
      ],
    },
    {
      id: "who-wallet",
      heading: "Who should you include in a wallet onboarding study?",
      paragraphs: [
        "Recruit for the audience you ship to. A DeFi app may need returning traders; a consumer app may need first-time Solana users with handholding on connect only.",
        "Use the study planner screener text for newcomers when your marketing promises an easy first deposit.",
      ],
    },
    {
      id: "how-run-wallet",
      heading: "How should you run remote wallet onboarding sessions?",
      paragraphs: [
        "Unmoderated remote tasks with think-aloud. Send the product URL and any install notes beforehand. Reviewers tag each wallet popup with success, retry, or abandon.",
      ],
    },
  ];
}

function walletFaq(): TemplateFaq[] {
  return [
    {
      question: "Should onboarding tests use mainnet or devnet?",
      answer:
        "Use devnet or small capped mainnet amounts disclosed in the brief. The goal is to observe decisions, not to stress testers with loss.",
    },
    {
      question: "Can I test mobile wallet apps with this script?",
      answer:
        "This script targets desktop browser flows. Adapt tasks for mobile screen capture separately; do not assume identical connector behavior.",
    },
    {
      question: "Where does this fit in a Solana launch plan?",
      answer:
        "Run onboarding tests before paid acquisition. Pair with the Solana user testing guide for method choice and with the planner for budget scope.",
    },
  ];
}

function blinkBlock(): SeoBlock {
  return {
    seoTitle: "Solana Actions User Testing: Blink Preview & Sign Script | nTrust",
    metaDescription:
      "Solana Actions user testing for Blink links: preview comprehension, wallet confirm, and outcome checks. Built for crypto user testing before you share URLs, not API QA.",
    primaryKeyword: "Solana Actions user testing",
    headline: "How do you test a Solana Action link before launch?",
    hubTeaser: "User test for action link previews, amounts, and wallet confirmations before you share URLs.",
    directAnswer:
      "Give testers the exact Blink URL you will ship. Before connect, ask what they think will happen on chain. Record desktop browser, screen, and voice while they read the preview, sign, and verify wallet activity. This is user comprehension testing, not a substitute for endpoint or CORS QA.",
    problem:
      "Action links compress a transaction into one URL. Users may sign without parsing token flows, especially when previews are dense or wallets collapse details. A broken preview erodes trust faster than a failed swap because the link is shared publicly.",
    benefits: [
      "See whether previews match wallet simulation text in plain language.",
      "Catch scary or vague warnings before links go to social feeds.",
      "Build a repeatable clip library for compliance and design reviews.",
    ],
    recruit: [
      "Desktop users comfortable with wallet-connected links.",
      "Include at least one tester unfamiliar with your action.",
      "Provide the production URL; do not retype links in chat.",
    ],
    sampleSize:
      "Five sessions per action variant. Add sessions when you change parameters, icons, or default amounts on the preview card.",
    method:
      "Unmoderated remote think-aloud. Optionally pre-check endpoints with engineering; this script covers human comprehension and signing behavior only.",
    measurements: [
      "Accurate plain-language prediction before connect.",
      "Whether warnings are read or skipped.",
      "Success finding the transaction in wallet activity.",
      "Trust factors cited after the task (domain, copy, wallet cues).",
    ],
    mistakes: [
      "Confusing Blink API smoke tests with user testing.",
      "Changing the URL mid-study without versioning recordings.",
      "Testing only with authors who know the happy path.",
      "Omitting failure states (rejected sign, insufficient funds).",
    ],
    tasks: blinkTasks(),
    sections: blinkSections(),
    comparison: {
      caption: "User testing versus engineering checks for Blinks",
      headers: ["Activity", "Owner", "This script"],
      rows: [
        ["GET, OPTIONS, POST protocol checks", "Engineering", "No"],
        ["Preview comprehension and signing", "Product and research", "Yes"],
        ["dial.to or inspector render review", "Engineering or QA", "Helpful before user sessions"],
        ["Unmoderated recordings with narration", "Research", "Yes"],
      ],
    },
    faq: blinkFaq(),
    relatedLinks: [
      { href: "/templates/wallet-onboarding-test-script", label: "Wallet onboarding script" },
      { href: "/templates/dex-swap-test-script", label: "DEX swap script" },
      ...SHARED_RELATED,
    ],
    plannerProduct: "blink",
    plannerGoal: "general_feedback",
    diagram: "blink_action",
  };
}

function blinkTasks(): TemplateTaskRow[] {
  return [
    { step: "Open the Blink URL in a desktop browser.", watchFor: "Redirect errors, domain mismatch, shields blocking." },
    { step: "State what they believe will happen on chain before connecting.", watchFor: "Wrong token direction, missing fees." },
    { step: "Connect when prompted.", watchFor: "Wrong wallet, connect before reading." },
    { step: "Review amounts, tokens, and warnings on the confirmation screen.", watchFor: "Skipped warnings, unit errors." },
    { step: "Sign and wait for success or error.", watchFor: "Silent failure, no retry." },
    { step: "Verify outcome in wallet activity.", watchFor: "Cannot find txn or balance change." },
    { step: "Afterward: what would make them trust this action link?", watchFor: "Need concrete UI or domain cues." },
  ];
}

function blinkSections(): TemplateSection[] {
  return [
    {
      id: "why-blink",
      heading: "Why test Blinks with users if engineering already QA'd the endpoint?",
      paragraphs: [
        "Protocol-correct responses can still confuse humans. Testers reveal whether titles, icons, and parameter labels communicate intent before connect.",
        "User tests also show how people behave when a wallet hides details behind a generic approve sheet.",
      ],
    },
    {
      id: "recruit-blink",
      heading: "Who should open your Blink in a usability study?",
      paragraphs: [
        "Mix one unfamiliar tester with regular users of wallet actions. Unfamiliar users surface trust questions your team no longer voices.",
        "If the action moves funds, use the same caps you would for swap testing.",
      ],
    },
    {
      id: "run-blink",
      heading: "How do you run Blink usability sessions remotely?",
      paragraphs: [
        "Send the exact URL. Ask for a prediction before connect every time. Do not coach them through warnings unless your study goal is support content, not product UX.",
        "Store clips of preview and wallet screens side by side for design critiques.",
        "Unmoderated remote think-aloud. Optionally pre-check endpoints with engineering; this script covers human comprehension and signing behavior only.",
      ],
    },
  ];
}

function blinkFaq(): TemplateFaq[] {
  return [
    {
      question: "Is this the same as testing with dial.to or an inspector?",
      answer:
        "No. Inspectors help validate rendering and transactions. This script tests whether real users understand and trust the flow.",
    },
    {
      question: "Can testers use any wallet?",
      answer:
        "Use the wallets you officially support. Note wallet name in the screener so you can compare behavior across clients.",
    },
    {
      question: "What should I link from X or social posts?",
      answer:
        "Post the same URL you test. Changing paths after registration breaks comparability between analytics and recordings.",
    },
  ];
}

function perpsBlock(): SeoBlock {
  return {
    seoTitle: "DeFi Trading UX Testing: Perpetuals Order Entry Script | nTrust",
    metaDescription:
      "DeFi trading UX testing script for Solana perpetuals: order entry, margin and liquidation copy, and exit tasks with experienced traders.",
    primaryKeyword: "DeFi trading UX testing",
    headline: "How do you user-test a perps trading flow?",
    hubTeaser: "Order entry, risk labels, and position exit tasks for perpetuals on Solana.",
    directAnswer:
      "Run five to ten remote sessions with traders who used perps or leveraged spot before. Tasks cover sizing, reading margin and liquidation warnings aloud, submit, locating the position, and closing with in-product controls. Use small test size and record desktop browser, screen, and voice.",
    problem:
      "Perps interfaces pack risk into dense panels. Traders may submit orders while unsure which number is liquidation price, or they hunt for close buttons under stress. Copy that sounds fine in legal review still fails when paired with live market movement.",
    benefits: [
      "Learn whether risk labels are read before submit, not after a loss.",
      "Watch sizing mistakes between collateral and position fields.",
      "Validate close and reduce flows without live support chat.",
    ],
    recruit: [
      "Traders with perps or leveraged spot experience on any chain.",
      "Small test orders only; disclose maximum notional in the brief.",
      "Desktop terminal layouts first; mobile perps need a separate script.",
    ],
    sampleSize:
      "Five traders for one terminal layout. Ten when you compare simple versus advanced modes or two onboarding tours.",
    method:
      "Unmoderated remote think-aloud on staging or production with caps. Ask traders to read risk lines aloud before submit. Clip misunderstood labels with the exact on-screen text.",
    measurements: [
      "Correct collateral versus size entry without silent correction.",
      "Ability to state liquidation price in their own words before confirm.",
      "Time to find close or reduce after opening a position.",
      "Misinterpretations of stop loss versus liquidation messaging.",
    ],
    mistakes: [
      "Testing only with internal traders who know keyboard shortcuts.",
      "Using live size without caps, which distracts from UX with PnL fear.",
      "Hiding advanced risk behind toggles testers never open.",
      "Treating stop-loss setup as optional when your study goal is risk comprehension.",
    ],
    tasks: perpsTasks(),
    sections: perpsSections(),
    comparison: {
      caption: "Simple versus advanced perps layouts in studies",
      headers: ["Layout", "Recruit profile", "Watch closest"],
      rows: [
        ["Simplified perps", "Spot graduates", "Liquidation copy versus stop controls"],
        ["Pro terminal", "Active perps traders", "Collateral versus size fields"],
        ["Mobile perps", "Mobile-first traders", "Separate study; do not merge clips"],
      ],
    },
    faq: perpsFaq(),
    relatedLinks: [
      { href: "/templates/dex-swap-test-script", label: "DEX swap script" },
      { href: "/guides/usertesting-alternatives-crypto", label: "UserTesting alternatives for crypto" },
      ...SHARED_RELATED,
    ],
    plannerProduct: "perps",
    plannerGoal: "first_transaction",
    diagram: "perps_entry",
  };
}

function perpsTasks(): TemplateTaskRow[] {
  return [
    { step: "Connect and open the trading workspace.", watchFor: "Read-only mode, missing equity display." },
    { step: "Select a market and size a small test order.", watchFor: "Collateral versus size confusion." },
    { step: "Read margin, fees, and liquidation warnings aloud.", watchFor: "Warnings below fold, collapsed panels." },
    { step: "Submit and confirm in the wallet if required.", watchFor: "Extra signatures without explanation." },
    { step: "Locate the open position and explain risk in their own words.", watchFor: "Cannot find position card." },
    { step: "Close or reduce using in-product controls.", watchFor: "Hidden close, weak confirm recap." },
    { step: "Afterward: which risk label was hardest to understand?", watchFor: "Capture exact label text." },
  ];
}

function perpsSections(): TemplateSection[] {
  return [
    {
      id: "why-perps",
      heading: "Why run perps UX testing before marketing leverage?",
      paragraphs: [
        "Leverage products amplify small copy mistakes. A misunderstood unit on the order ticket can become a support incident within minutes of launch.",
        "Usability testing does not replace risk disclosures or market safeguards; it shows whether traders actually consume them under time pressure.",
      ],
    },
    {
      id: "who-perps",
      heading: "Who should trade in a perps usability study?",
      paragraphs: [
        "Recruit for the skill tier you ship. A simplified perps mode may target spot users; a pro terminal needs active perps traders.",
        "State experience requirements in the screener so you do not misread confusion as a UX bug.",
      ],
    },
    {
      id: "how-run-perps",
      heading: "How should you run remote perps usability sessions?",
      paragraphs: [
        "Unmoderated remote think-aloud on staging or production with caps. Ask traders to read risk lines aloud before submit. Clip misunderstood labels with the exact on-screen text.",
      ],
    },
    {
      id: "risk-copy",
      heading: "What risk copy should recordings capture?",
      paragraphs: [
        "Ask testers to read margin, liquidation, and fee lines aloud before submit. Clip any pause where they guess or skip.",
        "Compare stop-loss controls separately from liquidation distance; many products conflate them in trader mental models.",
      ],
    },
  ];
}

function perpsFaq(): TemplateFaq[] {
  return [
    {
      question: "Do I need ten traders for every perps study?",
      answer:
        "Five is enough for one layout on one market. Use ten when comparing two designs or segments such as casual versus professional traders.",
    },
    {
      question: "Can this script run on mainnet?",
      answer:
        "Use the smallest practical size with a written cap. Many teams use staging with market-shaped data; match what your compliance team allows.",
    },
    {
      question: "How does this relate to the DEX swap script?",
      answer:
        "Swap script covers spot exchange flows. Use this perps script when margin, leverage, and position management are in scope.",
    },
  ];
}
