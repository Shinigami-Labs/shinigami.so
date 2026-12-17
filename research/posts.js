// Research index, shown newest first. To add a post: write research/<slug>/index.html, then add an entry here.
window.POSTS = [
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
