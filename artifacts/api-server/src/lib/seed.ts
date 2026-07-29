import { db, workspacesTable, connectionsTable, actionItemsTable, skillsTable, skillInstallationsTable, skillRunsTable, approvalsTable, weeklyReportsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

const SKILLS = [
  {
    id: "com.cairo.revenue-recovery-queue",
    name: "Revenue Recovery Queue",
    category: "revenue_operations",
    objective: "Surface conversations and meetings requiring a next move every morning.",
    requiredConnectors: ["crm", "gmail", "google_calendar"],
    cadence: "daily",
    expectedOutcome: "More meetings and recovered pipeline with less manual inbox searching.",
    whyPayFor: "The value is continuous: new leads, replies, deadlines, and silence patterns change every day.",
    installCount: 847,
  },
  {
    id: "com.cairo.weekly-sales-command-brief",
    name: "Weekly Sales Command Brief",
    category: "revenue_operations",
    objective: "Every Monday, summarize pipeline movement, overdue actions, deal risk, and booked meetings.",
    requiredConnectors: ["crm", "gmail", "google_calendar", "slack"],
    cadence: "weekly",
    expectedOutcome: "A clearer sales week and fewer deals slipping through gaps.",
    whyPayFor: "A one-time prompt cannot see this week's changing pipeline or hold the team to recurring follow-through.",
    installCount: 612,
  },
  {
    id: "com.cairo.deal-risk-coach",
    name: "Deal Risk Coach",
    category: "revenue_operations",
    objective: "Review active opportunities for missing deal anatomy, stalled momentum, and weak next steps.",
    requiredConnectors: ["crm", "gmail", "google_calendar"],
    cadence: "weekly",
    expectedOutcome: "More realistic forecasts and earlier intervention on at-risk revenue.",
    whyPayFor: "Risk changes after each email, call, and stage update, so the review must recur.",
    installCount: 389,
  },
  {
    id: "com.cairo.no-reply-rescue",
    name: "No-Reply Rescue",
    category: "revenue_operations",
    objective: "Detect threads that reached commercial intent and then went silent.",
    requiredConnectors: ["gmail", "crm"],
    cadence: "daily",
    expectedOutcome: "Recovered opportunities without reps manually reviewing old threads.",
    whyPayFor: "The queue renews constantly as prospects reply, go quiet, or book meetings.",
    installCount: 445,
  },
  {
    id: "com.cairo.inbound-lead-qualification",
    name: "Inbound Lead Qualification",
    category: "revenue_operations",
    objective: "Score inbound leads by fit, urgency, and engagement. Route to the right owner.",
    requiredConnectors: ["gmail", "crm"],
    cadence: "daily",
    expectedOutcome: "Faster response time and more qualified meetings.",
    whyPayFor: "Lead volume and intent are live signals; ongoing monitoring protects conversion.",
    installCount: 298,
  },
  {
    id: "com.cairo.website-conversion-intelligence",
    name: "Website Conversion Intelligence",
    category: "marketing",
    objective: "Analyze visitor questions, abandonment patterns, and lead outcomes for conversion fixes.",
    requiredConnectors: ["crm"],
    cadence: "weekly",
    expectedOutcome: "More conversion from the same traffic and better website messaging.",
    whyPayFor: "Customer questions and traffic behavior change as campaigns, offers, and seasons change.",
    installCount: 156,
  },
  {
    id: "com.cairo.customer-health-churn-radar",
    name: "Customer Health and Churn Radar",
    category: "customer_success",
    objective: "Score accounts for churn signals and create a save-plan draft with an owner.",
    requiredConnectors: ["crm", "gmail", "stripe"],
    cadence: "weekly",
    expectedOutcome: "Reduced churn and earlier saves of valuable customers.",
    whyPayFor: "Health is a moving condition, not a static profile. It needs weekly monitoring.",
    installCount: 521,
  },
  {
    id: "com.cairo.expansion-opportunity-radar",
    name: "Expansion Opportunity Radar",
    category: "customer_success",
    objective: "Find feature requests, usage growth, new teams, and budget signals for upsell angles.",
    requiredConnectors: ["crm", "gmail", "stripe"],
    cadence: "weekly",
    expectedOutcome: "More revenue from the existing customer base.",
    whyPayFor: "Expansion signals emerge gradually across fresh interactions and must be captured when timely.",
    installCount: 274,
  },
  {
    id: "com.cairo.renewal-payment-recovery",
    name: "Renewal and Payment Recovery",
    category: "customer_success",
    objective: "Create a daily failed-payment queue and renewal timeline with drafted recovery messages.",
    requiredConnectors: ["stripe", "crm", "gmail"],
    cadence: "daily",
    expectedOutcome: "Improved cash collection and renewal retention.",
    whyPayFor: "Invoices, payment status, and renewal timing are continuously changing operational data.",
    installCount: 367,
  },
  {
    id: "com.cairo.support-insight-deflection",
    name: "Support Insight and Deflection Report",
    category: "operations",
    objective: "Group recurring issues, identify missing documentation, and draft FAQ recommendations.",
    requiredConnectors: ["gmail"],
    cadence: "weekly",
    expectedOutcome: "Lower support workload and better self-service.",
    whyPayFor: "New tickets continuously reveal what customers need and where documentation is failing.",
    installCount: 203,
  },
  {
    id: "com.cairo.response-time-sla-guardian",
    name: "Response-Time and SLA Guardian",
    category: "operations",
    objective: "Monitor response windows, unassigned conversations, and breached SLAs.",
    requiredConnectors: ["gmail", "slack"],
    cadence: "daily",
    expectedOutcome: "Faster response and fewer avoidable escalations.",
    whyPayFor: "SLA performance is measured minute by minute and requires ongoing watch.",
    installCount: 189,
  },
  {
    id: "com.cairo.meeting-to-execution",
    name: "Meeting-to-Execution Assistant",
    category: "operations",
    objective: "After each meeting, extract decisions, tasks, owners, deadlines, and commitments.",
    requiredConnectors: ["google_calendar", "gmail"],
    cadence: "event_triggered",
    expectedOutcome: "Less administration and more reliable execution after meetings.",
    whyPayFor: "Each new meeting creates new obligations; the workflow compounds in value over time.",
    installCount: 734,
  },
  {
    id: "com.cairo.project-delivery-pulse",
    name: "Project Delivery Pulse",
    category: "engineering",
    objective: "Translate issues, PRs, and team updates into a weekly client-safe status report.",
    requiredConnectors: ["github", "slack"],
    cadence: "weekly",
    expectedOutcome: "Fewer status meetings and higher client confidence.",
    whyPayFor: "Progress and blockers evolve every week; clients pay for consistent visibility.",
    installCount: 312,
  },
  {
    id: "com.cairo.engineering-release-readiness",
    name: "Engineering Release Readiness",
    category: "engineering",
    objective: "Review open PRs, blocking issues, and checklist status for a launch-readiness report.",
    requiredConnectors: ["github", "slack"],
    cadence: "event_triggered",
    expectedOutcome: "Fewer release surprises and clearer accountability.",
    whyPayFor: "Every release has a new set of code, risks, owners, and customer impact.",
    installCount: 241,
  },
  {
    id: "com.cairo.voice-of-customer-digest",
    name: "Voice-of-Customer Digest",
    category: "marketing",
    objective: "Synthesize requests, complaints, and competitor references into a monthly product brief.",
    requiredConnectors: ["gmail", "slack"],
    cadence: "monthly",
    expectedOutcome: "Better product priorities, marketing language, and customer experience.",
    whyPayFor: "The customer's voice changes over time; trend detection is valuable only with history.",
    installCount: 178,
  },
  {
    id: "com.cairo.marketing-content-engine",
    name: "Marketing Content Engine",
    category: "marketing",
    objective: "Turn current objections, wins, and product changes into a weekly content plan with drafts.",
    requiredConnectors: ["crm", "gmail"],
    cadence: "weekly",
    expectedOutcome: "Consistent relevant marketing with less blank-page work.",
    whyPayFor: "Fresh sales and customer signals produce more credible content than a one-time brainstorm.",
    installCount: 134,
  },
  {
    id: "com.cairo.competitive-market-signal-watcher",
    name: "Competitive Signal Watcher",
    category: "revenue_operations",
    objective: "Monitor approved accounts and competitors for meaningful changes and prepare positioning responses.",
    requiredConnectors: ["crm", "gmail"],
    cadence: "weekly",
    expectedOutcome: "Better timing and more informed sales conversations.",
    whyPayFor: "Signals have a short shelf life; the customer pays for being alerted when events happen.",
    installCount: 167,
  },
  {
    id: "com.cairo.pipeline-hygiene-sweep",
    name: "Pipeline Hygiene Sweep",
    category: "revenue_operations",
    objective: "Audit CRM records weekly for missing fields, stale activity, and unsupported forecasts.",
    requiredConnectors: ["crm", "gmail"],
    cadence: "weekly",
    expectedOutcome: "Cleaner forecast data and more dependable management decisions.",
    whyPayFor: "CRM decay is continuous. A single cleanup is undone unless the system checks every week.",
    installCount: 298,
  },
  {
    id: "com.cairo.founder-executive-briefing",
    name: "Founder Executive Briefing",
    category: "executive",
    objective: "Produce a weekly executive brief: revenue movement, biggest risks, and three decisions to take.",
    requiredConnectors: ["crm", "stripe", "gmail", "google_calendar"],
    cadence: "weekly",
    expectedOutcome: "Faster, higher-quality leadership decisions.",
    whyPayFor: "Executives pay for an always-current operating picture, not a static dashboard.",
    installCount: 423,
  },
  {
    id: "com.cairo.process-automation-finder",
    name: "Process Automation Opportunity Finder",
    category: "operations",
    objective: "Analyze repeat requests and handoffs to recommend one high-value automation per month.",
    requiredConnectors: ["gmail", "slack"],
    cadence: "monthly",
    expectedOutcome: "A prioritized automation roadmap tied to actual work patterns.",
    whyPayFor: "The best automation opportunities appear after observing recurring work over time.",
    installCount: 89,
  },
];

const now = new Date();
function daysAgo(n: number) {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return d;
}
function weeksAgo(n: number) {
  return daysAgo(n * 7);
}

export async function seed() {
  logger.info("Checking seed data...");

  // Seed workspace
  const existing = await db.select().from(workspacesTable).where(eq(workspacesTable.id, 1));
  if (existing.length === 0) {
    await db.insert(workspacesTable).values({
      name: "Acme Corp",
      timezone: "America/New_York",
      deliveryDay: "monday",
      deliveryTime: "08:00",
      status: "active",
      notificationEmail: "ops@acme.com",
    });
  }

  // Seed connections
  const existingConns = await db.select().from(connectionsTable).where(eq(connectionsTable.workspaceId, 1));
  if (existingConns.length === 0) {
    await db.insert(connectionsTable).values([
      { workspaceId: 1, provider: "gmail", status: "active", lastSyncAt: daysAgo(0), scopes: ["gmail.readonly"] },
      { workspaceId: 1, provider: "google_calendar", status: "active", lastSyncAt: daysAgo(0), scopes: ["calendar.readonly"] },
      { workspaceId: 1, provider: "slack", status: "error", scopes: [] },
      { workspaceId: 1, provider: "stripe", status: "disconnected", scopes: [] },
      { workspaceId: 1, provider: "github", status: "disconnected", scopes: [] },
      { workspaceId: 1, provider: "crm", status: "disconnected", scopes: [] },
    ]);
  }

  // Seed skills
  const existingSkills = await db.select().from(skillsTable);
  if (existingSkills.length === 0) {
    await db.insert(skillsTable).values(SKILLS);
  }

  // Seed skill installations
  const existingInstalls = await db.select().from(skillInstallationsTable).where(eq(skillInstallationsTable.workspaceId, 1));
  if (existingInstalls.length === 0) {
    const nextMonday = new Date(now);
    nextMonday.setDate(now.getDate() + ((1 + 7 - now.getDay()) % 7 || 7));
    nextMonday.setHours(8, 0, 0, 0);
    const nextTomorrow = new Date(now);
    nextTomorrow.setDate(now.getDate() + 1);
    nextTomorrow.setHours(8, 0, 0, 0);

    await db.insert(skillInstallationsTable).values([
      {
        workspaceId: 1,
        skillId: "com.cairo.revenue-recovery-queue",
        status: "active",
        schedule: "0 8 * * *",
        deliveryDestination: "email",
        lastRunAt: daysAgo(1),
        nextRunAt: nextTomorrow,
      },
      {
        workspaceId: 1,
        skillId: "com.cairo.weekly-sales-command-brief",
        status: "active",
        schedule: "0 8 * * 1",
        deliveryDestination: "email",
        lastRunAt: daysAgo(7),
        nextRunAt: nextMonday,
      },
      {
        workspaceId: 1,
        skillId: "com.cairo.meeting-to-execution",
        status: "active",
        schedule: "event",
        deliveryDestination: "email",
        lastRunAt: daysAgo(2),
        nextRunAt: null,
      },
    ]);
  }

  // Seed action items
  const existingItems = await db.select().from(actionItemsTable).where(eq(actionItemsTable.workspaceId, 1));
  if (existingItems.length === 0) {
    await db.insert(actionItemsTable).values([
      {
        workspaceId: 1,
        type: "unanswered_inbound",
        score: 87,
        status: "pending",
        reason: "Sarah Chen wrote last 3 days ago expressing interest in the Enterprise plan. No reply from you.",
        draftText: "Hi Sarah,\n\nThank you for reaching out about the Enterprise plan. I wanted to follow up and make sure your questions didn't fall through the cracks.\n\nWould you be available for a 20-minute call this week to discuss your specific requirements?\n\nBest,",
        contactName: "Sarah Chen",
        contactEmail: "sarah.chen@venture.io",
        subject: "Re: Enterprise pricing inquiry",
        skillId: "com.cairo.revenue-recovery-queue",
        evidence: [
          { id: 1, type: "email", content: "Hi, I'm the VP of Operations at Venture.io. We're evaluating enterprise solutions and your product came up in our shortlist. I'd love to understand your pricing for a 50-seat deployment. Could we set up a call?", sender: "sarah.chen@venture.io", occurredAt: daysAgo(3).toISOString(), sourceUrl: null },
          { id: 2, type: "email", content: "Following up on my previous email — still hoping to connect!", sender: "sarah.chen@venture.io", occurredAt: daysAgo(1).toISOString(), sourceUrl: null },
        ],
        scoreComponents: { "external_waiting": 25, "commercial_intent": 20, "recency": 15, "engaged_participants": 10, "urgency": 17 },
        dueAt: null,
      },
      {
        workspaceId: 1,
        type: "post_meeting_gap",
        score: 79,
        status: "pending",
        reason: "Demo call with Marcus Rivera ended 48 hours ago. No follow-up email or CRM note has been created.",
        draftText: "Hi Marcus,\n\nGreat connecting yesterday — it was clear that the automation challenges your team is facing are exactly what Skills is designed to solve.\n\nAs promised, I'm attaching the case study from a similar deployment. I'll also put together a tailored proposal based on the 3 workflows we discussed.\n\nNext step: Can we schedule a follow-up for Thursday to review it together?\n\nTalk soon,",
        contactName: "Marcus Rivera",
        contactEmail: "marcus.r@techcorp.com",
        subject: "Skills demo follow-up",
        skillId: "com.cairo.revenue-recovery-queue",
        evidence: [
          { id: 3, type: "calendar_event", content: "Skills Product Demo — 45 minute session. Attendees: You, Marcus Rivera (AE), Jennifer Kim (IT Manager)", sender: null, occurredAt: daysAgo(2).toISOString(), sourceUrl: null },
        ],
        scoreComponents: { "recent_meeting": 20, "external_waiting": 20, "commercial_intent": 15, "recency": 14, "participants": 10 },
        dueAt: null,
      },
      {
        workspaceId: 1,
        type: "stale_commercial",
        score: 73,
        status: "pending",
        reason: "Proposal sent to Clearwater Solutions 9 days ago. No reply. Thread contained pricing discussion.",
        draftText: "Hi David,\n\nI wanted to check in on the proposal I shared last week for Clearwater Solutions. I know decision timelines can shift — is this still on your radar for Q3?\n\nHappy to adjust the scope or address any concerns from your leadership team.\n\nLet me know how best to support the evaluation.",
        contactName: "David Park",
        contactEmail: "d.park@clearwater.co",
        subject: "Clearwater Solutions — Implementation Proposal",
        skillId: "com.cairo.no-reply-rescue",
        evidence: [
          { id: 4, type: "email", content: "Hey David, attached is the full proposal for a 3-month implementation. We're looking at a $48K commitment for Phase 1. Let me know if the team has questions.", sender: "you@acme.com", occurredAt: daysAgo(9).toISOString(), sourceUrl: null },
          { id: 5, type: "email", content: "Thanks for sending this over. I'll review with the team and get back to you.", sender: "d.park@clearwater.co", occurredAt: daysAgo(9).toISOString(), sourceUrl: null },
        ],
        scoreComponents: { "commercial_intent": 20, "stale_window": 15, "recency": 12, "external_waiting": 16, "value_at_stake": 10 },
        dueAt: null,
      },
      {
        workspaceId: 1,
        type: "promise_gap",
        score: 68,
        status: "pending",
        reason: "You promised to send a case study to Elena Vasquez 5 days ago. No follow-up email found.",
        draftText: "Hi Elena,\n\nApologies for the delay — as promised, here are the two case studies most relevant to your use case:\n\n• [Manufacturing Co — 40% reduction in follow-up time]\n• [SaaS startup — recovering $180K in stale pipeline]\n\nLet me know if you'd like to dive deeper into either of these on our next call.",
        contactName: "Elena Vasquez",
        contactEmail: "elena@meridian.ai",
        subject: "Sending over the case studies I mentioned",
        skillId: "com.cairo.revenue-recovery-queue",
        evidence: [
          { id: 6, type: "email", content: "Happy to share more detail! I'll send over a couple of case studies that match your industry. Watch your inbox.", sender: "you@acme.com", occurredAt: daysAgo(5).toISOString(), sourceUrl: null },
        ],
        scoreComponents: { "promise_detected": 25, "recency": 18, "external_waiting": 15, "commercial_intent": 10 },
        dueAt: null,
      },
      {
        workspaceId: 1,
        type: "unanswered_inbound",
        score: 61,
        status: "pending",
        reason: "Inbound inquiry from James Whitfield about integration capabilities. 2 days without response.",
        draftText: "Hi James,\n\nThanks for reaching out! Skills integrates natively with Gmail, Google Calendar, Slack, GitHub, Stripe, and most major CRMs.\n\nI'd love to learn more about your specific integration needs — would a quick 15-minute call work this week?",
        contactName: "James Whitfield",
        contactEmail: "james@blueridge.io",
        subject: "Question about integrations",
        skillId: "com.cairo.revenue-recovery-queue",
        evidence: [
          { id: 7, type: "email", content: "Hi, we're currently evaluating platforms and wanted to know which CRMs you natively support and if there's a Zapier integration.", sender: "james@blueridge.io", occurredAt: daysAgo(2).toISOString(), sourceUrl: null },
        ],
        scoreComponents: { "external_waiting": 25, "recency": 15, "intent": 12, "participants": 9 },
        dueAt: null,
      },
      {
        workspaceId: 1,
        type: "deal_risk",
        score: 54,
        status: "pending",
        reason: "Orion Capital deal has been in 'Proposal' stage for 14 days. No stakeholder engagement recorded.",
        draftText: "Hi Rachel,\n\nI wanted to check in on the Orion Capital evaluation. It's been a couple of weeks since we last spoke and I want to make sure the proposal is still meeting your needs.\n\nIs there any new information — stakeholder feedback, timeline changes, competing solutions — that I should know about?\n\nI'm happy to schedule a call or provide additional documentation.",
        contactName: "Rachel Morgan",
        contactEmail: "r.morgan@orioncapital.com",
        subject: "Orion Capital — checking in on the evaluation",
        skillId: "com.cairo.deal-risk-coach",
        evidence: [
          { id: 8, type: "email", content: "We'll review the proposal internally and come back to you by end of month.", sender: "r.morgan@orioncapital.com", occurredAt: daysAgo(14).toISOString(), sourceUrl: null },
        ],
        scoreComponents: { "stale_stage": 20, "no_stakeholder": 15, "recency": 12, "commercial_intent": 7 },
        dueAt: null,
      },
      {
        workspaceId: 1,
        type: "unanswered_inbound",
        score: 48,
        status: "done",
        reason: "Follow-up from Meridian Tech about onboarding timeline. Responded.",
        draftText: null,
        contactName: "Tom Huang",
        contactEmail: "tom.h@meridiantech.io",
        subject: "Onboarding timeline question",
        skillId: "com.cairo.revenue-recovery-queue",
        evidence: [],
        scoreComponents: { "external_waiting": 20, "recency": 14, "intent": 14 },
        resolvedAt: daysAgo(1),
        dueAt: null,
      },
      {
        workspaceId: 1,
        type: "post_meeting_gap",
        score: 45,
        status: "snoozed",
        reason: "Post-meeting follow-up with Nexus Engineering snoozed until next week.",
        draftText: null,
        contactName: "Priya Nair",
        contactEmail: "priya@nexus.engineering",
        subject: "Follow up from discovery call",
        skillId: "com.cairo.meeting-to-execution",
        evidence: [],
        scoreComponents: { "recent_meeting": 20, "external_waiting": 15, "recency": 10 },
        dueAt: null,
      },
    ]);
  }

  // Seed skill runs
  const existingRuns = await db.select().from(skillRunsTable).where(eq(skillRunsTable.workspaceId, 1));
  if (existingRuns.length === 0) {
    await db.insert(skillRunsTable).values([
      { workspaceId: 1, skillId: "com.cairo.revenue-recovery-queue", trigger: "scheduled", status: "completed", startedAt: daysAgo(1), completedAt: new Date(daysAgo(1).getTime() + 2 * 60 * 1000), itemsGenerated: 5, itemsActedOn: 2 },
      { workspaceId: 1, skillId: "com.cairo.weekly-sales-command-brief", trigger: "scheduled", status: "completed", startedAt: daysAgo(7), completedAt: new Date(daysAgo(7).getTime() + 3 * 60 * 1000), itemsGenerated: 8, itemsActedOn: 5 },
      { workspaceId: 1, skillId: "com.cairo.meeting-to-execution", trigger: "event", status: "completed", startedAt: daysAgo(2), completedAt: new Date(daysAgo(2).getTime() + 1 * 60 * 1000), itemsGenerated: 3, itemsActedOn: 1 },
      { workspaceId: 1, skillId: "com.cairo.revenue-recovery-queue", trigger: "scheduled", status: "completed", startedAt: daysAgo(8), completedAt: new Date(daysAgo(8).getTime() + 2 * 60 * 1000), itemsGenerated: 6, itemsActedOn: 4 },
      { workspaceId: 1, skillId: "com.cairo.weekly-sales-command-brief", trigger: "scheduled", status: "failed", startedAt: daysAgo(14), completedAt: new Date(daysAgo(14).getTime() + 30 * 1000), itemsGenerated: 0, itemsActedOn: 0, errorMessage: "Gmail connection token expired" },
    ]);
  }

  // Seed approvals
  const existingApprovals = await db.select().from(approvalsTable).where(eq(approvalsTable.workspaceId, 1));
  if (existingApprovals.length === 0) {
    const expiresIn3Days = new Date(now);
    expiresIn3Days.setDate(now.getDate() + 3);

    await db.insert(approvalsTable).values([
      {
        workspaceId: 1,
        actionItemId: 1,
        actionType: "send_email",
        actionPayload: { to: "sarah.chen@venture.io", subject: "Re: Enterprise pricing inquiry", body: "Hi Sarah, following up on your inquiry about Enterprise pricing..." },
        status: "pending",
        impactSummary: "Responding within 48 hours increases conversion probability by 3x for inbound Enterprise leads.",
        expiresAt: expiresIn3Days,
      },
      {
        workspaceId: 1,
        actionItemId: 2,
        actionType: "create_task",
        actionPayload: { title: "Send Marcus Rivera proposal", dueDate: daysAgo(-2).toISOString(), assignee: "you" },
        status: "pending",
        impactSummary: "Creates a tracked task in CRM for the post-demo follow-up with Marcus Rivera.",
        expiresAt: expiresIn3Days,
      },
      {
        workspaceId: 1,
        actionItemId: null,
        actionType: "post_slack",
        actionPayload: { channel: "#revenue-ops", message: "Weekly pipeline digest: 3 deals at risk, 2 new inbound leads require follow-up." },
        status: "pending",
        impactSummary: "Notifies the revenue operations team of the weekly pipeline status.",
        expiresAt: expiresIn3Days,
      },
    ]);
  }

  // Seed weekly reports
  const existingReports = await db.select().from(weeklyReportsTable).where(eq(weeklyReportsTable.workspaceId, 1));
  if (existingReports.length === 0) {
    const weekDates = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => {
      const d = weeksAgo(n);
      const dayOfWeek = d.getDay();
      const daysToMonday = (dayOfWeek + 6) % 7;
      d.setDate(d.getDate() - daysToMonday);
      return d.toISOString().split("T")[0];
    });

    await db.insert(weeklyReportsTable).values([
      { workspaceId: 1, weekStartDate: weekDates[0], status: "completed", totalItems: 6, completedItems: 2, snoozedItems: 1, ignoredItems: 0, topSkills: ["com.cairo.revenue-recovery-queue", "com.cairo.meeting-to-execution"] },
      { workspaceId: 1, weekStartDate: weekDates[1], status: "completed", totalItems: 8, completedItems: 5, snoozedItems: 1, ignoredItems: 1, topSkills: ["com.cairo.revenue-recovery-queue", "com.cairo.weekly-sales-command-brief"] },
      { workspaceId: 1, weekStartDate: weekDates[2], status: "completed", totalItems: 7, completedItems: 4, snoozedItems: 2, ignoredItems: 0, topSkills: ["com.cairo.revenue-recovery-queue", "com.cairo.no-reply-rescue"] },
      { workspaceId: 1, weekStartDate: weekDates[3], status: "completed", totalItems: 5, completedItems: 3, snoozedItems: 1, ignoredItems: 1, topSkills: ["com.cairo.deal-risk-coach", "com.cairo.revenue-recovery-queue"] },
      { workspaceId: 1, weekStartDate: weekDates[4], status: "completed", totalItems: 10, completedItems: 7, snoozedItems: 2, ignoredItems: 0, topSkills: ["com.cairo.weekly-sales-command-brief", "com.cairo.revenue-recovery-queue"] },
      { workspaceId: 1, weekStartDate: weekDates[5], status: "completed", totalItems: 9, completedItems: 6, snoozedItems: 1, ignoredItems: 2, topSkills: ["com.cairo.revenue-recovery-queue", "com.cairo.customer-health-churn-radar"] },
      { workspaceId: 1, weekStartDate: weekDates[6], status: "completed", totalItems: 4, completedItems: 2, snoozedItems: 0, ignoredItems: 1, topSkills: ["com.cairo.meeting-to-execution"] },
      { workspaceId: 1, weekStartDate: weekDates[7], status: "failed", totalItems: 0, completedItems: 0, snoozedItems: 0, ignoredItems: 0, topSkills: [] },
    ]);
  }

  logger.info("Seed complete.");
}
