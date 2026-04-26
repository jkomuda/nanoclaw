#!/usr/bin/env node

import { initDatabase, createTask } from '../dist/db.js';
import { randomUUID } from 'crypto';

const CHAT_JID = 'slack:D0AV8M8MGNR';
const GROUP_FOLDER = 'main';  // Using main group for this task

const prompt = `Curate 8 premium executive thought leadership stories for LinkedIn across these 5 topic pillars:

1. **Org Leadership** — organizational design, AI transformation
2. **Design-Led Strategy** — competitive advantage through design strategy
3. **Strategic Resilience** — business resilience in volatile markets
4. **APAC Complexity** — Southeast Asia business, ASEAN digital economy
5. **AI Ethics & Governance** — AI regulation, board responsibility

**Sources** (but not limited to):
- Premium publications: HBR, Fortune, MIT Tech Review, The Verge, The Guardian, TechCrunch, Business Insider, Bloomberg, Fast Company
- Major consultancies: McKinsey, BCG, Bain, Deloitte, Accenture, PwC, EY, KPMG
- Research firms: BRG ThinkSet, DDI Leadership, LHH, Grant Thornton, Phenom
- Academic: MIT AI Risk, MIT Sloan, IMD, Kellogg

**Quality gates:**
- Articles must be max 4 days old from today
- Verify all URLs are non-paywalled before including them
- Each story must be from a DIFFERENT source (no duplicate sources)
- Write 100-120 words per story, 2-paragraph max
- Use executive advisor voice (authoritative but accessible)
- Include 12-16 strategic hashtags per story
- NO 1st person perspective, NO emojis

**Format each story as:**
[Headline or key insight]

[100-120 word summary in 2 paragraphs that explains why this matters for executives]

[Link to article]

#Hashtags #GoHere #LikeThis

---

Deliver exactly 8 stories covering the 5 pillars. Use WebSearch to find recent, relevant articles and WebFetch to verify they're not paywalled. Be thorough in your research and selective in your curation.`;

initDatabase();

const taskId = randomUUID();
const now = new Date();
const createdAt = now.toISOString();

// Cron: Mon & Wed at 22:30 UTC
// Format: minute hour day month weekday
// Monday = 1, Wednesday = 3
const cronExpression = '30 22 * * 1,3';

// Calculate next run time (simple calculation for next Monday or Wednesday at 22:30 UTC)
function getNextRunTime() {
  const now = new Date();
  const targetHour = 22;
  const targetMinute = 30;

  // Days of week: 0=Sunday, 1=Monday, 2=Tuesday, 3=Wednesday, 4=Thursday, 5=Friday, 6=Saturday
  const targetDays = [1, 3]; // Monday, Wednesday

  for (let daysAhead = 0; daysAhead <= 7; daysAhead++) {
    const candidate = new Date(now);
    candidate.setUTCDate(candidate.getUTCDate() + daysAhead);
    candidate.setUTCHours(targetHour, targetMinute, 0, 0);

    if (candidate > now && targetDays.includes(candidate.getUTCDay())) {
      return candidate;
    }
  }

  // Fallback (should never reach here)
  const fallback = new Date(now);
  fallback.setUTCDate(fallback.getUTCDate() + 1);
  fallback.setUTCHours(targetHour, targetMinute, 0, 0);
  return fallback;
}

const nextRun = getNextRunTime().toISOString();

console.log('Creating scheduled task:');
console.log('Task ID:', taskId);
console.log('Group folder:', GROUP_FOLDER);
console.log('Chat JID:', CHAT_JID);
console.log('Schedule:', cronExpression);
console.log('Next run:', nextRun);
console.log('');

createTask({
  id: taskId,
  group_folder: GROUP_FOLDER,
  chat_jid: CHAT_JID,
  prompt: prompt,
  schedule_type: 'cron',
  schedule_value: cronExpression,
  context_mode: 'isolated',
  next_run: nextRun,
  status: 'active',
  created_at: createdAt,
});

console.log('✓ LinkedIn curation task created successfully!');
console.log('');
console.log('The task will run every Monday and Wednesday at 22:30 UTC (Tue & Thu ~6:30 AM SGT)');
console.log('It will deliver 8 curated executive leadership stories to boost your LinkedIn profile.');
