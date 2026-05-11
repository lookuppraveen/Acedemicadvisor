import type { PersonaId } from "@/lib/persona/types";

export interface AICitation {
  label: string;
  source: string;
}

export interface AIResponse {
  body: string;
  citations: AICitation[];
}

const RESPONSES: Record<string, AIResponse> = {
  // Advisor — draft outreach
  "advisor:draft": {
    body: `Hi {firstName},

I wanted to check in. I noticed your recent Module 4 quiz dipped below your usual mark, and you haven't visited office hours in a few weeks. That's not unusual mid-semester — it's exactly the moment I like to reconnect.

Could we hold a quick 15-minute call this Thursday or Friday? I have a couple of ideas that have helped students with a similar pattern, and I'd love to walk through them with you.

If neither day works, just reply with two times that do.

Talking soon,
Maria`,
    citations: [
      { label: "Spring 2026 retention playbook §3.2", source: "Internal policy" },
      { label: "Outreach tone guide", source: "Advising handbook" },
    ],
  },
  "advisor:summarize": {
    body: `**Transcript snapshot — Maria Chen**

- Cumulative GPA: 3.8 (top quartile)
- Major requirements complete: 8 of 12; remaining: CS 410, CS 442, MATH 360, capstone
- Outstanding prerequisites: none
- Audit flags: missing one general-elective credit (PHIL 100 transferred without GE tag — registrar follow-up recommended)

Two highlights worth mentioning at the next 1:1:
1. Sustained upward trend in CS coursework — strong candidate for the honors capstone track.
2. Summer-internship eligibility is contingent on completing CS 410 in spring; ensure registration before priority deadline.`,
    citations: [
      { label: "Transcript_F24.pdf — page 2", source: "Document" },
      { label: "Honors capstone eligibility (§B)", source: "Program handbook" },
    ],
  },
  "advisor:interventions": {
    body: `Three intervention steps grounded in our retention playbook:

**1. Schedule a 1:1 within 5 business days.**
Frame it as a "midterm reset" rather than a probation conversation. Reference the playbook's *warm-handoff* tone (§3.2).

**2. Refer to peer-tutoring for the analytics block.**
Tier-2 referral; covered by the student fee — no out-of-pocket cost. Include the tutoring center calendar in your outreach.

**3. Put a 14-day check-in on the calendar.**
Even a 5-minute Slack-style nudge produces measurable retention lift per the Spring 2025 cohort study (§7.1).

Let me know if you'd like me to draft the outreach email and put the check-in on your calendar.`,
    citations: [
      { label: "Retention playbook §3.2", source: "Internal policy" },
      { label: "Spring 2025 cohort retention study §7.1", source: "Institutional research" },
    ],
  },
  "advisor:talking-points": {
    body: `**Talking points — empathetic, evidence-led**

1. **Open with what's working.** "Your recent project on data-pipelines was a strong sample of applied work — let's make sure that momentum continues."

2. **Surface the one signal that matters.** "I noticed quiz scores in module 4 dipped — that block tends to trip up about 30% of the cohort and it's recoverable. Want to talk through what felt different? "

3. **Offer a concrete next step they can choose.** Two options the student picks from feels less prescriptive than one:
   - Pair with a peer tutor for two sessions
   - Audit office hours for the next two weeks

4. **Close with continuity.** "Let's put a 14-day check-in on the calendar — short, just 5 minutes."`,
    citations: [
      { label: "Advising handbook — empathetic-coaching framework", source: "Handbook" },
    ],
  },
  // Recruiter
  "recruiter:explain-score": {
    body: `**Lead score: 82 / 100 (Qualified)**

Top three factors:
1. **Program-fit signal (very strong).** Stated interest in Data Science aligns with their CS undergrad and their volunteered career goal of "applied ML in healthcare."
2. **Engagement velocity (strong).** Opened 4 of 5 nurture emails within 24 hours; spent 6 minutes on the program page during their last visit.
3. **Funnel progression (positive).** Already submitted the program-fit survey, which historically lifts conversion by ~3.4×.

What's holding the score back: no campus-visit signal yet. Suggest offering a virtual fit-check call next.`,
    citations: [
      { label: "Lead-scoring model card v2.1", source: "Model registry" },
      { label: "Spring 2026 funnel benchmarks", source: "Analytics" },
    ],
  },
  "recruiter:first-touch": {
    body: `Hi {firstName},

I came across your program-fit survey for the MS Data Science track and wanted to reach out personally. Your interest in applied ML for healthcare is exactly the lane our Health-AI capstone faculty work in — I'd love to share a couple of recent student projects you might enjoy.

Are you free for a 20-minute virtual chat this week or next? If so, here are two slots I have open:
- Tuesday 2 PM ET
- Thursday 10 AM ET

If neither works, just reply with a window that does.

Welcome to the conversation,
Daniel`,
    citations: [
      { label: "MS DS program brief v4", source: "Program knowledge base" },
      { label: "Health-AI capstone abstracts (2025)", source: "Faculty bios" },
    ],
  },
  // Faculty
  "faculty:quiz": {
    body: `**Module 4 quiz — Photosynthesis (Bloom's Apply)**

10 questions · estimated 18 minutes · auto-grading enabled

1. *(MCQ)* In a chloroplast, the **light-dependent** reactions occur primarily in which structure?
2. *(MCQ)* Which molecule serves as the final electron acceptor in the light-independent reactions?
3. *(Short)* In two sentences, predict what happens to the Calvin cycle if a plant is moved into darkness for 48 hours.
4. *(Short)* Apply the Z-scheme to explain how energy flows from H₂O to NADPH.
5. *(MCQ)* If chlorophyll *b* were missing, which wavelength range would be least efficiently absorbed?
… *(showing 5 of 10 — full answer key + rubric attached)*

**Rubric highlights:** 60% conceptual application · 30% diagram interpretation · 10% reasoning quality.`,
    citations: [
      { label: "Bloom's taxonomy reference", source: "Pedagogy guide" },
      { label: "BIO 250 module 4 outcomes", source: "Course syllabus" },
    ],
  },
  // IT
  "it:fix-script": {
    body: `**Generated PowerShell — AD password reset (vetted)**

\`\`\`powershell
# Reset and unlock account; force change at next sign-in
param(
  [Parameter(Mandatory=$true)][string]$Identity
)

# Pre-flight: confirm account exists
$user = Get-ADUser -Identity $Identity -Properties LockedOut, Enabled
if (-not $user) { throw "User $Identity not found." }

# Generate temporary password
Add-Type -AssemblyName System.Web
$temp = [System.Web.Security.Membership]::GeneratePassword(14, 2)

Set-ADAccountPassword -Identity $Identity -Reset \\
  -NewPassword (ConvertTo-SecureString $temp -AsPlainText -Force)

Set-ADUser -Identity $Identity -ChangePasswordAtLogon $true
Unlock-ADAccount -Identity $Identity

Write-Output "Account $Identity reset. Temp password: $temp"
# ROLLBACK: re-lock with Set-ADAccountControl -LockedOut $true
\`\`\`

Ready to copy into the script editor.`,
    citations: [
      { label: "Account-management runbook §4.1", source: "Knowledge base" },
      { label: "Change-management policy v2.7", source: "Internal policy" },
    ],
  },
  // Admin
  "admin:audit": {
    body: `**Audit summary — week ending Sunday**

- 412 active AI users · 21.4 M tokens · $2,184 spend (3% under budget)
- 2 outputs were flagged by the bias-review queue; both routed to human reviewers within SLA.
- 1 anomaly: a single advisor account ran 9× the median outreach drafts in a 30-minute window. Investigated — confirmed a bulk back-to-school audit, not abuse.
- Policy v3.2 is awaiting sign-off; impacts citation-requirement and retention-clause language across all personas.

No FERPA exceptions. No GLBA exceptions. CSV export available below.`,
    citations: [
      { label: "Audit log — week 19", source: "Audit service" },
      { label: "AI policy v3.2 draft", source: "Compliance" },
    ],
  },
};

const FALLBACK: AIResponse = {
  body: `I've drafted a starting point grounded in this workspace's policies and the active context. Edit anything inline, or refine the draft with a follow-up prompt.

Some things you might ask next:
- *Make this warmer / shorter / more formal*
- *Cite specific evidence from the student's record*
- *Translate this into Spanish*
- *Schedule the follow-up on my calendar*`,
  citations: [
    { label: "Tone guide", source: "Workspace defaults" },
    { label: "Active context", source: "Current screen" },
  ],
};

export function pickResponse(persona: PersonaId, promptId: string | null): AIResponse {
  if (!promptId) return FALLBACK;
  const key = `${persona}:${promptId}`;
  return RESPONSES[key] ?? FALLBACK;
}

export function freeformResponse(_text: string): AIResponse {
  return FALLBACK;
}
