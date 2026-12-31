// Public advisories, newest first on the page. To add one, copy an entry:
//   title: short and plain · summary: one sentence on what went wrong · cve: the CVE number (leave out if none)
//   cve and severity are optional; date can be YYYY-MM when only the month is known
window.ADVISORIES = [
  {
    title: 'Blood: repeated HTTP/2 headers could use up a server\'s memory',
    summary: 'A client can repeat a stored header for one byte, but Blood\'s HTTP/2 and gRPC packages kept a full copy of each repeat while the request stayed open, with no limit across requests, so a few MB of traffic could crash a server. Fixed in Blood 0.0.29.',
    project: 'anomalyco/blood', severity: 'high', date: '2026-12-31',
    url: 'https://github.com/anomalyco/blood/security/advisories/GHSA-fh5c-w35h-j4m2',
  },
  {
    title: '$20,000 bug bounty: Agave hashed account addresses by 8 of their 32 bytes',
    summary: "The accounts write cache used a hasher that reads only 8 of an address's 32 bytes, so chosen addresses could all collide and one valid block could make every Agave validator replaying it do seconds of extra hash-table work. Fixed in Agave v4.3.0.",
    project: 'anza-xyz/agave', date: '2026-12-29',
    url: 'https://shinigami.so/research/agave-accounts-cache/',
  },
  {
    title: '$8,500 bug bounty: Agave kept every bank hash a voter gossiped for one slot',
    summary: 'Before Alpenglow, a validator with any stake could gossip votes for one future slot, each with a different bank hash, and every validator kept each hash in two unbounded maps until its root passed that slot. The gossip vote path has since been retired.',
    project: 'anza-xyz/agave', date: '2026-12-18',
    url: 'https://shinigami.so/research/agave-vote-hashes/',
  },
  {
    title: '$100,000 bug bounty: Agave IP echo server accepted unlimited connections',
    summary: 'The validator spawned a task for every TCP connection to its IP echo server with no limit, so anyone who could reach the gossip port could make it hold sockets and file descriptors without bound. Fixed in Agave v3.1.11 and v4.0.0-beta.3.',
    project: 'anza-xyz/agave', severity: 'high', date: '2026-12-17',
    url: 'https://shinigami.so/research/agave-ip-echo/',
  },
  {
    title: 'Panurus ttx: a payer could run views as the victim node',
    summary: 'The payment acknowledgement signed the exact bytes the payer sent, and one byte string could be both a valid payment and a remote view command, so a payer that could reach the view API could run any view as the node. Fixed in 0.30.0.',
    project: 'LFDT-Panurus/panurus', severity: 'high', date: '2026-12-17',
    url: 'https://github.com/LFDT-Panurus/panurus/security/advisories/GHSA-fp75-wf9h-gh57',
  },
  {
    title: 'Hono TrieRouter prototype pollution via the __proto__ method',
    summary: 'A request with __proto__ as its HTTP method made the router write to Object.prototype, so later requests in the same process failed until a restart.',
    project: 'hono', severity: 'medium', date: '2026-11-26',
    url: 'https://github.com/honojs/hono/security/advisories/GHSA-656w-x92q-369m',
  },
  {
    title: 'reveal.js XSS via the postMessage preview API',
    summary: 'previewIframe was not on the postMessage blocklist, so any page that could message a deck could open its preview overlay on an unchecked URL and run script. Fixed in 6.0.2.',
    project: 'hakimel/reveal.js', date: '2026-09-10',
    url: 'https://github.com/hakimel/reveal.js/commit/fbbe52bcce25739761ed484cfaa8a66fbef21cba',
  },
  {
    title: 'Cross-origin postMessage XSS in Apple Media Toolbox promotional template',
    summary: 'A promotional template in Apple Media Toolbox trusted postMessage input from other origins, letting an attacker inject script into the page.',
    project: 'Apple Media Toolbox', date: '2026-08',
    url: 'https://support.apple.com/en-us/102774',
  },
  {
    title: 'Bullfrog egress bypass via pipelined DNS',
    summary: 'The agent checked only the first DNS message in a TCP payload, so a second, pipelined query to a blocked domain slipped through and could carry data out.',
    project: 'bullfrogsec/bullfrog', severity: 'high', date: '2026-08-25',
    url: 'https://github.com/bullfrogsec/bullfrog/security/advisories/GHSA-236v-v2rq-6pq2',
  },
  {
    title: 'Bullfrog sudo restored despite enable-sudo: false',
    summary: 'With sudo disabled, the runner user could get root back through its membership of the docker group.',
    project: 'bullfrogsec/bullfrog', severity: 'high', date: '2026-08-23',
    url: 'https://github.com/bullfrogsec/bullfrog/security/advisories/GHSA-9268-j93p-r5mh',
  },
  {
    title: 'Gemini CLI remote code execution in CI workflows',
    summary: 'On headless CI runners, a crafted .gemini/.env file reached the container launcher unneutralised, letting an unauthenticated attacker run code on the host before the sandbox started.',
    project: 'gemini-cli · run-gemini-cli', severity: 'critical', date: '2026-06-24',
    cve: 'CVE-2026-12537', url: 'https://www.cve.org/CVERecord?id=CVE-2026-12537',
  },
  {
    title: 'Panurus EVM: any allowlisted node could mint or burn tokens',
    summary: 'Setup requests were endorsed after only an allowlist check, so any allowlisted node could rotate the public parameters and mint or burn tokens without an issuer or auditor key.',
    project: 'LFDT-Panurus/panurus', severity: 'high', date: '2026-12-15',
    url: 'https://github.com/LFDT-Panurus/panurus/security/advisories/GHSA-prr5-fq6p-qq7x',
  },
  {
    title: 'Panurus Fabric: one unendorsed transaction replaces public parameters',
    summary: 'The Fabric lookup ignored the transaction validation flag, so a single invalid, unendorsed transaction could replace the public parameters on every node.',
    project: 'LFDT-Panurus/panurus', severity: 'high', date: '2026-12-14',
    url: 'https://github.com/LFDT-Panurus/panurus/security/advisories/GHSA-5v9q-94r4-qm8h',
  },
  {
    title: 'Harden-Runner egress bypass via DNS over TCP',
    summary: 'With egress-policy set to block, DNS queries sent over TCP still left the runner, giving code in a workflow a way out to unapproved hosts.',
    project: 'step-security/harden-runner', severity: 'medium', date: '2026-03-17',
    cve: 'CVE-2026-32946', url: 'https://github.com/advisories/GHSA-g699-3x6g-wm3g',
  },
  {
    title: 'Harden-Runner egress bypass via DNS over HTTPS',
    summary: 'Data could leave a locked-down runner inside DNS-over-HTTPS queries sent through an allowed resolver such as dns.google.',
    project: 'step-security/harden-runner', severity: 'medium', date: '2026-03-17',
    cve: 'CVE-2026-32947', url: 'https://github.com/advisories/GHSA-46g3-37rh-v698',
  },
  {
    title: 'Parse Server JWT audience bypass',
    summary: 'Google, Apple and Facebook sign-in skipped the audience check, so a validly signed token issued for another app could log in as any user.',
    project: 'parse-server', severity: 'critical', date: '2026-03-09',
    cve: 'CVE-2026-30863', url: 'https://github.com/advisories/GHSA-x6fw-778m-wr9v',
  },
  {
    title: 'Parse Server read-only key could write files',
    summary: 'The readOnlyMasterKey could upload and delete files through the Files API, despite being meant for reads only.',
    project: 'parse-server', severity: 'medium', date: '2026-03-06',
    cve: 'CVE-2026-30228', url: 'https://github.com/advisories/GHSA-xfh7-phr7-gr2x',
  },
  {
    title: 'Parse Server read-only key could impersonate any user',
    summary: 'The /loginAs endpoint accepted the readOnlyMasterKey and returned a session with full read and write access as any user.',
    project: 'parse-server', severity: 'high', date: '2026-03-06',
    cve: 'CVE-2026-30229', url: 'https://github.com/advisories/GHSA-79wj-8rqv-jvp5',
  },
  {
    title: 'Parse Server read-only key could run Cloud Hooks and Jobs',
    summary: 'The readOnlyMasterKey could create, change and delete Cloud Hooks and start Cloud Jobs, which can be used to move data out.',
    project: 'parse-server', severity: 'high', date: '2026-03-05',
    cve: 'CVE-2026-29182', url: 'https://github.com/advisories/GHSA-vc89-5g3r-cmhh',
  },
  {
    title: 'Harden-Runner audit logging bypass',
    summary: 'In audit mode, outbound traffic sent with sendto, sendmsg or sendmmsg was never logged.',
    project: 'step-security/harden-runner', severity: 'medium', date: '2026-02-09',
    cve: 'CVE-2026-25598', url: 'https://github.com/advisories/GHSA-cpmj-h4f6-r6pq',
  },
  {
    title: 'Hono IP restriction bypass',
    summary: 'Out-of-range IPv4 octets such as 1.2.2.355 overflowed into the next octet, letting crafted addresses past IP allow and deny lists.',
    project: 'hono', severity: 'medium', date: '2026-01-27',
    cve: 'CVE-2026-24398', url: 'https://github.com/advisories/GHSA-r354-f388-2fhh',
  },
  {
    title: 'Hono JWT algorithm confusion',
    summary: 'The JWT middleware fell back to an unsafe default algorithm (HS256), allowing forged tokens and authentication bypass in some setups.',
    project: 'hono', severity: 'high', date: '2026-01-13',
    cve: 'CVE-2026-22817', url: 'https://github.com/advisories/GHSA-f67f-6cw9-8mq4',
  },
  {
    title: 'Hono JWK algorithm confusion',
    summary: 'When a JWK had no alg, verification trusted the alg in the unverified token header, so forged tokens could be accepted.',
    project: 'hono', severity: 'high', date: '2026-01-13',
    cve: 'CVE-2026-22818', url: 'https://github.com/advisories/GHSA-3vhc-576x-3qv4',
  },
];
