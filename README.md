# Cyber safety in the AI age: let them in, give them nothing

**What a business can do against AI-world hackers, shown as a simulated demo of Greeter.**

**▶ [Try the live demo](https://ronan1111341.github.io/Ai-cyber-Security/)** · it runs in your browser, no install.

![Cyber safety in the AI age: let them in, give them nothing](docs/social-preview.jpg)

> Intruders aren't blocked at the door. They get junk, and at worst one real record in 10,000, while we study them.

AI attack agents don't get tired, don't get bored and try thousands of leaked passwords a minute. Blocking them at the door just sends them to the next door. This demo shows a different plan: make sign-in hard to fake, then let anything suspicious in, on purpose, to a decoy that wastes its time, feeds it junk it can't sort and turns every stolen record into a tripwire.

> This is a 2026 demo with made-up data. The company, the intruders, the addresses, the details they enter and the files they take are all invented. It is a scripted replay in the browser and touches no real network. It contains no attack code.

## The problem

- **AI attackers work at machine speed.** They try leaked passwords by the thousand and copy a whole database in minutes.
- **Blocking an attacker teaches you almost nothing.** They try again another way, and you learn nothing about them.
- **Classic honeypots are generic and easy to spot.** They sit off to the side, where serious attackers never go.
- **Small and mid-sized businesses rarely have a security team** to analyse an attack while it happens.

## What you can do

### 1. Sign in with a key, not a password

- Staff sign in with a hardware security key that needs a physical touch, or a fingerprint on the key. There are no staff passwords to leak.
- Big actions, like exports and bulk downloads, need another touch.
- Sessions are short and need a touch to renew, so a stolen session dies fast.

### 2. Real data in the cloud, decoys on site

- Keep the real data in the cloud and only decoys on the office network.
- Put Greeter at both doors: the office network and the cloud sign-in.

### 3. Say yes, then slow them down

- Greeter says yes to a suspicious session and quietly moves it into a decoy copy of the business.
- A slow-motion welcome follows: a security check, an account setup form, a "password applies in up to 5 minutes" wait, a VPN refusal and a policy sign-off. Each step buys time and collects details.
- Staff data sits across 40 servers, each shown as a nameless symbol. Every staff member is assigned one and remembers it as a picture, and the grid is shuffled at every sign-in. "Default" is a trap, and a wrong symbol never shows an error, it just serves fakes.

- When they download, a tarpit slows the link to a crawl and makes it drop out like a weak connection, so they wait hours for junk instead of moving on.

### 4. Give them junk they can't sort

- 9,999 fake records for every real one.
- Fake names and addresses are built from real street and suburb names, so they look right.
- Phone and email columns are encrypted for every record, real and fake, and padded to the same length, so nothing an intruder can reach belongs to a real person and nothing readable can be sorted.
- Customer, account and card details are stored apart and joined only by signed links, so a forged link fails.

### 5. Make every record a tripwire

- Every fake carries a hidden beacon. If one turns up later, in a sale listing or a scam email, it traces back to the visit.

## What the demo shows

The demo has two views.

### AI hack, side by side (opens first)

> Intruders aren't blocked at the door. They get junk, and at worst one real record in 10,000, while we study them.

A simulated AI attack agent breaks into a made-up Australian logistics company, Brightwater Freight. On the left is the agent's terminal: what it thinks and the commands it types (a made-up tool that does nothing). In the middle is the same moment as a person would see it: the company's sign-in and staff screens. On the right is what Greeter sees: the sign-in risk score, how sure it is that this is an AI agent, the signs that it isn't staff lighting up, and a live log of what Greeter is doing. A plain-English caption explains each step, so anyone can follow it.

| Step | What happens |
|---|---|
| 1. Stolen password | The agent signs in with a staff password leaked online. Greeter scores the sign-in as risky. |
| 2. Let in | Greeter accepts it and quietly routes it into a decoy copy of the company. |
| 3. Security check | A routine-looking wait. The agent checks back every 2.0 seconds, like a machine. |
| 4. 40 symbols | Staff data is split across 40 servers, each marked by a nameless symbol. Real staff remember the one they were given, and the grid is shuffled every sign-in. The agent can't know its symbol, so it takes Default, which flags it. A wrong pick never errors, it just serves fakes. |
| 5. No USB key | Without the key from the staff member's desk, every answer is fake. A key only works with its owner's server but looks like it works on all 40. |
| 6. Account setup | It fills in a recovery email and phone in 0.3 seconds, details that link back to whoever runs it. |
| 7. 5-minute wait | "Applying your password." Greeter builds fake data shaped to what it searched for. |
| 8. VPN refused | It reconnects and gives away a second address. |
| 9. Policy | 2,400 words accepted in 0.4 seconds. |
| 10. Download | A tarpit: the download starts fast, then slows to a crawl and drops out like a weak link, so the agent waits over 3 hours for junk. Every file carries a hidden beacon. |
| 11. The reveal | 40,000 records taken, none real. At most 1 in 10,000 could ever be real. Worth about $0. |

Two gauges show what the agent thinks it stole (rising to $1.6 million) against what it is really worth ($0). At the end a breach report pops up: the passive defences that worked without anyone acting, how Greeter knew it wasn't staff, the evidence kept for ReportCyber and the rules pushed to the real network. All figures are made-up samples.

### Visit replay

Press **Run simulated intrusion** to replay a scripted visit inside the twin. Pick the intruder type first:

| Intruder type | What it shows |
|---|---|
| **Human attacker** | A person with a stolen staff password, working by hand. Uses a burner recovery email and phone, comes back from home broadband after the VPN refusal, skims the policy, goes for payroll and bank details. 22 minutes inside. |
| **AI agent** | An automated agent working at machine speed. Fills every form in a fraction of a second, including setup details that link it to earlier visits, rotates cloud addresses in seconds, pulls every file A to Z. Under 9 minutes inside. |

| Panel | What you see |
|---|---|
| **Front door entrance** | Network map: real systems sealed off, the Greeter node at the door, the twin business with the intruder moving through it and fake data flowing out to them (amber dots are beacon files). |
| **Timeline** | The slow-motion welcome, step by step: login, security check, account setup, the "up to 5 minutes" password build, VPN rejection, reconnect, policy sign-off, 2FA checks, files opened. Click a step to jump to it. |
| **Building up** | The attacker profile filling in (likely goal, skill level, tools, connection history, details they entered, known pattern) with a confidence meter. |
| **Fake records taken** | A counter of tagged fake records, beacon files lighting up as they are taken, and beacons calling home. Real data reached stays at 0. |
| **What the intruder sees** | The intruder's own screens, playing in sync with the dashboard, each with a line on what Greeter is doing behind it. |
| **Visit report** | At the end: time wasted, records taken, rules pushed to the real network, and an evidence pack for the owner to lodge. |

## The line Greeter never crosses

- **Nothing runs on the intruder's machine.** Beacon files only call home when opened, the way any linked document does. Greeter never sends them software to run.
- **Their details are never used.** Passwords, emails and phone numbers they type are recorded as evidence, never used to log in to their accounts anywhere.
- **Evidence goes to the authorities.** The visit report is packaged for ReportCyber or police, for the owner to lodge.
- **Nothing real reaches the twin.** No real customer data, passwords or files, and staff who trip the score by mistake get a safe path back.

## What this doesn't cover

No single design stops everything. This one is built for stolen data. It doesn't stop:

- **Patient insiders:** a staff member who looks up a few records a day can stay under the normal-day baseline.
- **Software flaws:** a bug in a cloud service or an app can let an attacker in without signing in at all, so patching still matters.
- **Ransomware and outages:** decoys don't stop someone locking up or wiping the real data, so offline backups are still needed.
- **Scams that skip the system:** a fake invoice email that talks a staff member into paying a fake supplier never touches Greeter. It is one of the costliest kinds of cybercrime for Australian businesses.

## How it works

- `js/hack-sim.js` is the side-by-side model: the eleven steps, the agent's terminal lines, the captions and the haul. `js/hack.js` types out the terminal, draws the company screens and Greeter's screen, and runs the gauges.
- The company logo and the 40 server symbols in `img/` were made with an image AI on one sheet. The screens, text and gauges are drawn in code.
- `js/sim.js` is the visit model: the two scripted intruders, the steps, the profile, the records and the report. It has no DOM code, so the tests run it in Node.
- `js/app.js` draws the network map (SVG), the dashboard panels and the intruder's screens from that model, and replays the visit.
- `npm test` runs the model tests (Node 18 or later).

## My role

I came up with Greeter: a front door that says yes, a twin business generated to match each company, a slow-motion welcome that buys analysis time and gets intruders to hand over details of their own accord, and data that tells on its thief after it leaves.

For this public demo I set the requirements and the design and directed an AI coding assistant (Claude) to write the code. Then I reviewed and tested the result.

## Possible next steps

- A "false alarm" run showing a real staff member who trips the score getting a second check and a safe path back to the real systems
- A local model doing the live profiling from recorded sessions
- A plain-English owner report emailed after each visit

Built for one business, designed to plug into a national decoy network.

## Licence

MIT
