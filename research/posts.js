// Research index, shown newest first. To add a post: write research/<slug>/index.html, then add an entry here.
window.POSTS = [
  {
    slug: 'agave-accounts-cache',
    tag: 'Agave',
    title: "$20,000 in bug bounty for slowing every Agave validator with chosen addresses",
    summary: "Agave keyed its accounts write cache with a hasher that reads 8 of an address's 32 bytes. Two families of chosen addresses collide at every possible offset, so one valid block could make every Agave validator replaying it do seconds of extra hash-table work.",
    date: '2026-12-29',
    author: 'Shinigami Research',
  },
  {
    slug: 'agave-vote-hashes',
    tag: 'Agave',
    title: "$8,500 in bug bounty for voting on a block that doesn't exist",
    summary: "Before Alpenglow, an Agave validator with any stake could gossip signed votes for one future slot, each with a different bank hash. Every receiving validator kept each hash in two unbounded maps until its root passed that slot.",
    date: '2026-12-18',
    author: 'Shinigami Research',
  },
  {
    slug: 'agave-ip-echo',
    tag: 'Agave',
    severity: 'high',
    title: "$100,000 in bug bounty from one missing limit in Solana's validator",
    summary: "Agave's IP echo server spawned a task for every TCP connection with no limit. Anyone who could reach a validator's gossip port could make it hold sockets and file descriptors without bound.",
    date: '2026-12-17',
    author: 'Shinigami Research',
  },
  {
    slug: 'gemini-cli-rce',
    cve: 'CVE-2026-12537',
    severity: 'critical',
    title: 'Host RCE in Gemini CLI from an untrusted repository',
    summary: 'CVE-2026-12537. A .gemini/.env file in an untrusted repo could make Gemini CLI run a shell command on the CI host before its sandbox started.',
    date: '2026-12-17',
    author: 'Shinigami Research',
  },
  {
    slug: 'proof-not-prose', draft: true,
    title: 'Proof, Not Prose: Why Every Shinigami Finding Ships With an Exploit',
    summary: 'A vulnerability report is a claim; an exploit is evidence. Why Shinigami treats every finding as a program that has to run against a disposable target before it counts.',
    date: '2026-12-16',
    author: 'Shinigami Research',
  },
];
