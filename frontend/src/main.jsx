// import React, { useEffect, useMemo, useState } from 'react';
// import { createRoot } from 'react-dom/client';
// import {
//   Sparkles, Copy, Download, ArrowRight, ShieldAlert,
//   AlertTriangle, CheckCircle2, ClipboardList, WandSparkles
// } from 'lucide-react';
// import './style.css';

// const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// const STORAGE_KEY = 'briefready-project-v1';

// function loadSavedState() {
//   try {
//     const saved = localStorage.getItem(STORAGE_KEY);
//     return saved ? JSON.parse(saved) : {};
//   } catch {
//     return {};
//   }
// }

// const sample =
//   'Build a website for a small bakery. Customers should be able to browse cakes and order online. It should look modern and work on mobile. We need it before next month. Include payment.';

// function getPriority(finding) {
//   const title = (finding.title || '').toLowerCase();
//   if (/(website|payment|order|booking|cart|login|checkout|authentication|mobile|responsive)/.test(title)) {
//     return 'Must Have';
//   }
//   if (/(search|notification)/.test(title)) {
//     return 'Should Have';
//   }
//   return 'Nice to Have';
// }

// function getPriorityReason(finding, priority) {
//   const title = (finding.title || '').toLowerCase();
//   if (priority === 'Must Have') {
//     if (/website/.test(title)) return 'The core product itself is explicitly requested; the project cannot deliver its stated purpose without it.';
//     if (/payment/.test(title)) return 'Payment is explicitly requested as part of the online purchase flow.';
//     if (/order|booking|cart|checkout/.test(title)) return 'This directly supports the primary transaction or task stated in the request.';
//     if (/login|authentication/.test(title)) return 'Access control is explicitly requested and may be required for the core user flow.';
//     if (/mobile|responsive/.test(title)) return 'Mobile support is explicitly requested, so it is part of the agreed product experience rather than an optional enhancement.';
//   }
//   if (priority === 'Should Have' && /(search|notification)/.test(title)) {
//     return 'Useful supporting functionality; confirm its business value and whether it belongs in the first release.';
//   }
//   return 'Suggested from the detected requirement; confirm business value and release scope with the client.';
// }

// function cleanEvidence(evidence) {
//   return (evidence || '')
//     .replace(/[“”]/g, '')
//     .replace(/\s+/g, ' ')
//     .trim();
// }

// function getStoryContext(finding) {
//   const title = (finding.title || '').toLowerCase();
//   const evidence = cleanEvidence(finding.evidence);
//   const source = evidence.replace(/[.!?]+$/, '');
//   const combined = `${title} ${evidence}`.toLowerCase();

//   // Match specific user-facing capabilities before broad labels such as "website".
//   if (/payment/.test(combined)) {
//     return {
//       actor: 'customer',
//       action: 'make a payment for an online purchase',
//       outcome: 'complete the payment step in the agreed checkout flow',
//       evidence: source,
//       criteria: [
//         'A customer can access the payment step in the agreed online ordering flow.',
//         'The payment provider and supported payment methods must be selected with the client before implementation.',
//         'The expected behavior for successful, declined, cancelled, and interrupted payments must be agreed and tested.'
//       ]
//     };
//   }

//   if (/order|browse cakes|browse products|place an order/.test(combined)) {
//     return {
//       actor: 'customer',
//       action: 'browse the bakery’s cakes and place an order online',
//       outcome: 'purchase bakery products without having to place the order in person',
//       evidence: source,
//       criteria: [
//         'Customers can access the cake-browsing and online-ordering flow described in the request.',
//         'The information required to place an order and the order confirmation behavior must be agreed with the client.',
//         'Any product options, availability rules, delivery or collection choices, and order changes not stated in the request require client confirmation.'
//       ]
//     };
//   }

//   if (/mobile|responsive/.test(combined)) {
//     return {
//       actor: 'customer',
//       action: 'use the bakery website on a mobile device',
//       outcome: 'access the requested bakery website experience on a mobile screen',
//       evidence: source,
//       criteria: [
//         'The website supports the mobile-device experience requested by the client.',
//         'The agreed key pages and actions can be used on the mobile devices and screen sizes selected for testing.',
//         'Specific device support, browser coverage, and responsive breakpoints must be agreed before they become acceptance conditions.'
//       ]
//     };
//   }

//   if (/website|web app/.test(combined)) {
//     return {
//       actor: 'visitor',
//       action: 'access the bakery website',
//       outcome: 'view and use the bakery’s agreed online presence',
//       evidence: source,
//       criteria: [
//         'The bakery website is available through the agreed web address and can be opened by visitors.',
//         'The pages and information to be included in the website must be confirmed with the client.',
//         'Branding, content, and any additional website functions not stated in the request require client approval.'
//       ]
//     };
//   }

//   if (/booking|appointment/.test(combined)) {
//     return {
//       actor: 'customer',
//       action: 'make a booking',
//       outcome: 'complete the booking task described in the request',
//       evidence: source,
//       criteria: [
//         'The user can start and complete the booking flow agreed with the client.',
//         'Required booking details, availability rules, and confirmation behavior must be defined.',
//         'Cancellation, rescheduling, and notification rules must be confirmed if they are in scope.'
//       ]
//     };
//   }

//   if (/cart/.test(combined)) {
//     return {
//       actor: 'customer',
//       action: 'manage items in the shopping cart',
//       outcome: 'review the items they intend to purchase',
//       evidence: source,
//       criteria: [
//         'The user can access the cart within the agreed shopping flow.',
//         'The cart behavior for adding, removing, and updating items must be agreed with the client.',
//         'Quantity limits, pricing, and persistence behavior must be confirmed if required.'
//       ]
//     };
//   }

//   if (/login|authentication|sign in/.test(combined)) {
//     return {
//       actor: 'registered user',
//       action: 'sign in to the application',
//       outcome: 'access the features permitted for their account',
//       evidence: source,
//       criteria: [
//         'A registered user can access the agreed sign-in flow.',
//         'The accepted sign-in method and required account fields must be confirmed.',
//         'Password recovery, session duration, and account-lockout behavior must be specified if they are in scope.'
//       ]
//     };
//   }

//   if (/notification|email|sms/.test(combined)) {
//     return {
//       actor: 'intended recipient',
//       action: 'receive the requested notification',
//       outcome: 'receive information through the communication channel mentioned',
//       evidence: source,
//       criteria: [
//         'The agreed event triggers the notification described in the request.',
//         'The notification channel, message content, and recipient rules must be confirmed.',
//         'Delivery failure and retry behavior must be agreed if required.'
//       ]
//     };
//   }

//   if (/admin panel|dashboard|report/.test(combined)) {
//     return {
//       actor: 'administrator',
//       action: 'use the requested administrative view',
//       outcome: 'access the information or controls described in the request',
//       evidence: source,
//       criteria: [
//         'An authorised administrator can access the agreed administrative view.',
//         'The information, actions, and permission levels included in the view must be confirmed.',
//         'Any export, filtering, or audit requirements must be specified if they are in scope.'
//       ]
//     };
//   }

//   if (/search/.test(combined)) {
//     return {
//       actor: 'user',
//       action: 'search the application',
//       outcome: 'find information using the search capability requested',
//       evidence: source,
//       criteria: [
//         'The user can enter a search query in the agreed search interface.',
//         'The searchable fields and expected result behavior must be confirmed.',
//         'Filtering, sorting, empty-state, and typo-handling behavior must be specified if required.'
//       ]
//     };
//   }

//   const actor = /admin|staff|employee/i.test(evidence) ? 'staff member'
//     : /student/i.test(evidence) ? 'student'
//     : /patient/i.test(evidence) ? 'patient'
//     : /teacher/i.test(evidence) ? 'teacher'
//     : /customer|buyer|seller/i.test(evidence) ? 'customer'
//     : 'intended user';

//   return {
//     actor,
//     action: `use ${finding.title || 'the requested capability'}`,
//     outcome: 'complete the task described in the original request',
//     evidence: source,
//     criteria: [
//       `The delivered capability must match the source request: “${source || 'No evidence sentence was returned.'}”.`,
//       'The user can access and use this capability in the flow agreed with the client.',
//       'Details not stated in the source request must be confirmed before they are treated as acceptance conditions.'
//     ]
//   };
// }

// function makeUserStory(finding) {
//   const title = (finding.title || 'Requirement').trim();
//   const context = getStoryContext(finding);

//   return {
//     id: finding.id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
//     title,
//     priority: getPriority(finding),
//     priorityReason: getPriorityReason(finding, getPriority(finding)),
//     userStory: `As a ${context.actor}, I want to ${context.action}, so that I can ${context.outcome}.`,
//     acceptanceCriteria: context.criteria,
//     evidence: finding.evidence || 'No source evidence was returned for this finding.'
//   };
// }

// // Audience labels describe who the product is for; they are useful metadata,
// // but they are not standalone product capabilities and should not become stories.
// function isStoryWorthy(finding) {
//   const title = (finding.title || '').trim();
//   // Audience/user-group findings remain visible in the findings report,
//   // but should not become feature stories in the delivery backlog.
//   return !/^(target\s*users?|target\s*audience|intended\s*users?|user\s*group|users?)$/i.test(title);
// }

// function App() {
//   const [savedState] = useState(loadSavedState);
//   const [request, setRequest] = useState(() => savedState.request ?? sample);
//   const [data, setData] = useState(() => savedState.data ?? null);
//   const [brief, setBrief] = useState(() => savedState.brief ?? '');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [tab, setTab] = useState('All');
//   const [priorityOverrides, setPriorityOverrides] = useState(() => savedState.priorityOverrides ?? {});
//   const [storyEdits, setStoryEdits] = useState(() => savedState.storyEdits ?? {});
//   const [storyStatuses, setStoryStatuses] = useState(() => savedState.storyStatuses ?? {});

//   // Keep the current project on this browser so refreshes do not erase work.
//   useEffect(() => {
//     try {
//       localStorage.setItem(STORAGE_KEY, JSON.stringify({
//         request, data, brief, priorityOverrides, storyEdits, storyStatuses
//       }));
//     } catch {
//       setError('Your browser could not save this project locally. Export the brief to keep a backup.');
//     }
//   }, [request, data, brief, priorityOverrides, storyEdits, storyStatuses]);

//   async function analyse() {
//     setLoading(true);
//     setError('');
//     try {
//       const response = await fetch(`${API}/api/analyse`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ requestText: request })
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.message || 'Analysis failed');
//       setData(result);
//       setBrief(result.brief || '');
//       setPriorityOverrides({});
//       setStoryEdits({});
//       setStoryStatuses({});
//       setTab('All');
//     } catch (err) {
//       setError(
//         `${err.message} — make sure the Spring Boot backend is running on port 8080.`
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   const lists = data
//     ? {
//         All: [...(data.confirmed || []), ...(data.unclear || []), ...(data.missing || [])],
//         Confirmed: data.confirmed || [],
//         Unclear: data.unclear || [],
//         Missing: data.missing || []
//       }
//     : {};

//   function exportBrief() {
//     const additions = [
//       '',
//       '---',
//       '',
//       '## Readiness calculation',
//       `- Confirmed: ${confirmedCount}`,
//       `- Unclear: ${unclearCount}`,
//       `- Missing: ${missingCount}`,
//       `- Readiness: ${readinessScore}% (${confirmedCount}/${totalFindings})`,
//       '- Formula: confirmed requirements ÷ all detected requirements × 100.',
//       '- This is a completeness indicator, not a guarantee of project readiness.',
//       '',
//       '## Project risk assessment',
//       `- Overall risk score: ${riskScore}/100`,
//       `- Risk level: ${risk?.level || 'Unknown'}`,
//       `- Flagged risk factors: ${riskItems.length}`,
//       `- Sum of listed risk points: ${riskPointsTotal}`,
//       '- The risk score is a deterministic heuristic, not a probability of project failure.',
//       ...riskItems.flatMap(item => [
//         '',
//         `### ${item.title || item.category || 'Risk'} — ${item.level || 'Unrated'}`,
//         `- Reason: ${item.reason || 'Not provided'}`,
//         `- Potential impact: ${item.impact || 'Not provided'}`,
//         `- Suggested mitigation: ${item.mitigation || 'Not provided'}`,
//         `- Risk points: ${Number(item.points || 0)}`
//       ]),
//       '',
//       '## Editable requirement backlog',
//       '> Drafts based only on confirmed findings. Review with the client before implementation.',
//       ''
//     ];
//     for (const story of stories) {
//       additions.push(
//         `### ${story.title}`,
//         `- Approval status: ${story.status}`,
//         `- Priority: ${story.priority}`,
//         `- Priority rationale: ${story.priorityReason}`,
//         `- User story: ${story.userStory}`,
//         '- Draft acceptance criteria:',
//         ...story.acceptanceCriteria.map(item => `  - ${item}`),
//         `- Source evidence: ${story.evidence}`,
//         ''
//       );
//     }
//     additions.push(
//       '## Scope note',
//       'Priorities, user stories and acceptance criteria are editable heuristic drafts. They do not add requirements or commitments without client approval.'
//     );
//     const anchor = document.createElement('a');
//     const url = URL.createObjectURL(
//       new Blob([`${brief}\n${additions.join('\n')}`], { type: 'text/markdown' })
//     );
//     anchor.href = url;
//     anchor.download = 'BriefReady-Project-Brief.md';
//     anchor.click();
//     URL.revokeObjectURL(url);
//   }

//   const confirmed = data?.confirmed || [];
//   const confirmedCount = confirmed.length;
//   const unclearCount = data?.unclear?.length || 0;
//   const missingCount = data?.missing?.length || 0;
//   const totalFindings = confirmedCount + unclearCount + missingCount;
//   const readinessScore = totalFindings
//     ? Math.round((confirmedCount / totalFindings) * 100)
//     : 0;
//   const readinessLabel =
//     readinessScore >= 80 ? 'Ready' :
//     readinessScore >= 60 ? 'Needs review' :
//     readinessScore >= 40 ? 'Not ready' : 'Early stage';
//   const readinessTone =
//     readinessScore >= 80 ? 'good' :
//     readinessScore >= 60 ? 'review' :
//     readinessScore >= 40 ? 'warning' : 'low';

//   const risk = data?.riskReport;
//   const riskLevel = (risk?.level || 'Unknown').toLowerCase();
//   const riskScore = Math.max(0, Math.min(100, Number(risk?.score || 0)));
//   const riskItems = risk?.risks || [];
//   const riskPointsTotal = riskItems.reduce((sum, item) => sum + Number(item.points || 0), 0);

//   // Only confirmed findings become draft stories. Unclear and missing items
//   // stay in the clarification workflow and are never silently promoted.
//   const generatedStories = useMemo(
//     () => confirmed.filter(isStoryWorthy).map(makeUserStory),
//     [data]
//   );

//   const stories = generatedStories.map(story => ({
//     ...story,
//     priority: priorityOverrides[story.id] || story.priority,
//     status: storyStatuses[story.id] || 'Draft',
//     priorityReason: getPriorityReason(
//       { title: story.title },
//       priorityOverrides[story.id] || story.priority
//     ),
//     userStory: storyEdits[story.id]?.userStory ?? story.userStory,
//     acceptanceCriteria: storyEdits[story.id]?.acceptanceCriteria ?? story.acceptanceCriteria
//   }));

//   const priorityCounts = stories.reduce((counts, story) => {
//     counts[story.priority] = (counts[story.priority] || 0) + 1;
//     return counts;
//   }, {});

//   function updateStoryStatus(id, value) {
//     setStoryStatuses(current => ({ ...current, [id]: value }));
//   }

//   function updateStory(id, field, value) {
//     setStoryEdits(current => ({
//       ...current,
//       [id]: { ...current[id], [field]: value }
//     }));
//   }

//   function exportStories() {
//     const lines = [
//       `# ${data?.projectTitle || 'Project'} — Requirement Backlog`,
//       '',
//       '> Draft backlog generated from explicitly confirmed findings. Review priorities and acceptance criteria with the client before implementation.',
//       ''
//     ];
//     for (const story of stories) {
//       lines.push(
//         `## ${story.title}`,
//         `**Approval status:** ${story.status}`,
//         `**Priority:** ${story.priority}`,
//         `**Priority rationale:** ${story.priorityReason}`,
//         '',
//         `**User story:** ${story.userStory}`,
//         '',
//         '**Draft acceptance criteria:**',
//         ...story.acceptanceCriteria.map(item => `- ${item}`),
//         '',
//         `**Source evidence:** ${story.evidence}`,
//         '',
//         '---',
//         ''
//       );
//     }
//     const anchor = document.createElement('a');
//     const url = URL.createObjectURL(
//       new Blob([lines.join('\n')], { type: 'text/markdown' })
//     );
//     anchor.href = url;
//     anchor.download = 'BriefReady-Requirement-Backlog.md';
//     anchor.click();
//     URL.revokeObjectURL(url);
//   }

//   async function copyStories() {
//     const text = stories.map(story =>
//       `${story.title} — ${story.priority} — ${story.status}\n${story.userStory}\nAcceptance criteria:\n${story.acceptanceCriteria.map(x => `- ${x}`).join('\n')}`
//     ).join('\n\n');
//     try {
//       await navigator.clipboard.writeText(text);
//     } catch {
//       setError('Clipboard access was blocked by the browser. Use Export backlog instead.');
//     }
//   }

//   return (
//     <div className="wrap">
//       <header>
//         <div className="logo"><Sparkles /></div>
//         <b>Brief<span>Ready</span></b>
//         <small>REQUIREMENT INTELLIGENCE</small>
//       </header>

//       <main>
//         <div className="hero">
//           <label>FROM AMBIGUITY TO CLARITY</label>
//           <h1>Turn vague requests into<br /><em>build-ready briefs.</em></h1>
//           <p>
//             Paste a client request. Find what is clear, what needs clarification,
//             and what is missing — before development begins.
//           </p>
//         </div>

//         <section className="card">
//           <div className="head">
//             <div>
//               <small>01 / INPUT</small>
//               <h2>Client project request</h2>
//             </div>
//             <button className="ghost" onClick={() => setRequest(sample)}>
//               Load example
//             </button>
//           </div>

//           <textarea
//             value={request}
//             onChange={event => setRequest(event.target.value)}
//             aria-label="Client project request"
//           />

//           <div className="foot">
//             <span>{request.length} characters · Minimum 20</span>
//             <button
//               className="primary"
//               disabled={loading || request.trim().length < 20}
//               onClick={analyse}
//             >
//               {loading ? 'Analysing…' : <>Analyse request <ArrowRight size={16} /></>}
//             </button>
//           </div>
//           {error && <p className="error">{error}</p>}
//         </section>

//         {data ? (
//           <section className="results">
//             <div className="head">
//               <div>
//                 <small>02 / ANALYSIS</small>
//                 <h2>{data.projectTitle}</h2>
//               </div>
//               <span className="done">✓ Analysis complete</span>
//             </div>

//             <div className="stats">
//               <div>✓ <b>{confirmedCount}</b><small>Confirmed</small></div>
//               <div>⚠ <b>{unclearCount}</b><small>Unclear</small></div>
//               <div>× <b>{missingCount}</b><small>Missing</small></div>
//               <div>？ <b>{(data.questions || []).length}</b><small>Questions</small></div>
//             </div>

//             <section className={`card readiness-card readiness-${readinessTone}`}>
//               <div className="readiness-heading">
//                 <div>
//                   <small>03 / PROJECT READINESS</small>
//                   <h3>Project readiness score</h3>
//                 </div>
//                 <span className={`readiness-pill ${readinessTone}`}>{readinessLabel}</span>
//               </div>
//               <div className="readiness-score-row">
//                 <div>
//                   <span className="readiness-score">{readinessScore}%</span>
//                   <p className="hint">Based on {totalFindings} detected requirements</p>
//                 </div>
//                 <div
//                   className="readiness-meter"
//                   role="progressbar"
//                   aria-label="Project readiness"
//                   aria-valuemin="0"
//                   aria-valuemax="100"
//                   aria-valuenow={readinessScore}
//                 >
//                   <div className="readiness-meter-fill" style={{ width: `${readinessScore}%` }} />
//                 </div>
//               </div>
//               <div className="readiness-breakdown">
//                 <span className="confirmed-dot">{confirmedCount} Confirmed</span>
//                 <span className="unclear-dot">{unclearCount} Unclear</span>
//                 <span className="missing-dot">{missingCount} Missing</span>
//               </div>
//               <p className="readiness-note">
//                 Calculation: {confirmedCount} confirmed ÷ {totalFindings} detected × 100 = {readinessScore}%.
//                 Unclear and missing items remain outside the confirmed count. This is a completeness indicator,
//                 not a guarantee that the project is ready to build.
//               </p>
//             </section>

//             {risk ? (
//               <section className={`card risk-card risk-${riskLevel}`}>
//                 <div className="risk-heading">
//                   <div>
//                     <small>04 / PROJECT RISK DETECTION</small>
//                     <h3><ShieldAlert size={19} /> Risk assessment</h3>
//                   </div>
//                   <span className={`risk-pill ${riskLevel}`}>
//                     {risk.level || 'Unrated'} risk
//                   </span>
//                 </div>

//                 <div className="risk-score-row">
//                   <div>
//                     <span className="risk-score">{riskScore}</span>
//                     <span className="risk-out-of"> / 100</span>
//                     <p className="hint">Rule-based risk indicator</p>
//                   </div>
//                   <div className="risk-meter" aria-label={`Risk score ${riskScore} out of 100`}>
//                     <div className="risk-meter-fill" style={{ width: `${riskScore}%` }} />
//                   </div>
//                 </div>

//                 {risk.summary && <p className="risk-summary">{risk.summary}</p>}
//                 <p className="risk-disclaimer">
//                   Score breakdown: the listed risk points total {riskPointsTotal}. The overall score is
//                   {riskPointsTotal === riskScore ? ' the sum of these points' : ' calculated by the backend rule set'}.
//                   {riskItems.length ? ` ${riskItems.length} risk factors were flagged.` : ' No individual risk factors were returned.'}
//                 </p>

//                 <div className="risk-list">
//                   {(risk.risks || []).length ? risk.risks.map((item, index) => (
//                     <article className="risk-item" key={`${item.title || 'risk'}-${index}`}>
//                       <div className="risk-item-top">
//                         <b>{item.title || item.category || `Risk ${index + 1}`}</b>
//                         <span className={`risk-tag ${(item.level || 'medium').toLowerCase()}`}>
//                           {item.level || 'Risk'}
//                         </span>
//                       </div>
//                       {item.reason && <p><strong>Why flagged:</strong> {item.reason}</p>}
//                       {item.impact && <p><strong>Potential impact:</strong> {item.impact}</p>}
//                       {item.mitigation && <p><strong>Suggested mitigation:</strong> {item.mitigation}</p>}
//                       <small className="risk-points">{Number(item.points || 0)} risk points</small>
//                     </article>
//                   )) : (
//                     <p className="hint">No risks were flagged by the current rule set.</p>
//                   )}
//                 </div>

//                 <p className="risk-disclaimer">
//                   This score is a deterministic heuristic based on detected gaps and wording.
//                   It is not a probability of project failure. Review each item with the client.
//                 </p>
//               </section>
//             ) : (
//               <section className="card risk-card">
//                 <small>04 / PROJECT RISK DETECTION</small>
//                 <p className="hint">
//                   This API response did not include a risk report. Confirm that the updated
//                   backend is running, then analyse the request again.
//                 </p>
//               </section>
//             )}

//             <section className="card">
//               <small>05 / FINDINGS</small>
//               <h3>Requirement breakdown</h3>
//               <nav>
//                 {Object.keys(lists).map(name => (
//                   <button
//                     key={name}
//                     className={tab === name ? 'selected' : ''}
//                     onClick={() => setTab(name)}
//                   >
//                     {name}
//                   </button>
//                 ))}
//               </nav>

//               {lists[tab].map((finding, index) => (
//                 <article key={finding.id || `${finding.title}-${index}`}>
//                   <b>
//                     {finding.title}
//                     <i className={finding.category}>{finding.category}</i>
//                   </b>
//                   <p>{finding.detail}</p>
//                   <blockquote>{finding.evidence}</blockquote>
//                 </article>
//               ))}
//               <p className="hint">
//                 Evidence is drawn from the submitted text. Missing items are not assumed requirements.
//               </p>
//             </section>

//             <section className="card backlog-card">
//               <div className="backlog-heading">
//                 <div>
//                   <small>06 / REQUIREMENT PRIORITISATION</small>
//                   <h3><ClipboardList size={18} /> Requirement priority & user stories</h3>
//                   <p className="hint">
//                     Draft backlog generated only from confirmed findings. Review every priority and acceptance criterion with the client.
//                   </p>
//                 </div>
//                 <div className="backlog-actions">
//                   <button className="ghost" onClick={copyStories} disabled={!stories.length}>
//                     <Copy size={14} /> Copy
//                   </button>
//                   <button className="ghost" onClick={exportStories} disabled={!stories.length}>
//                     <Download size={14} /> Export backlog
//                   </button>
//                 </div>
//               </div>

//               <div className="priority-summary">
//                 <span className="priority-count">{stories.filter(story => story.status === 'Draft').length} Draft</span>
//                 <span className="priority-count">{stories.filter(story => story.status === 'Reviewed').length} Reviewed</span>
//                 <span className="priority-count">{stories.filter(story => story.status === 'Approved').length} Approved</span>
//                 <span className="priority-count must">{priorityCounts['Must Have'] || 0} Must Have</span>
//                 <span className="priority-count should">{priorityCounts['Should Have'] || 0} Should Have</span>
//                 <span className="priority-count nice">{priorityCounts['Nice to Have'] || 0} Nice to Have</span>
//               </div>

//               {stories.length ? stories.map((story, index) => (
//                 <article className="story-item" key={story.id}>
//                   <div className="story-top">
//                     <div>
//                       <small>USER STORY {String(index + 1).padStart(2, '0')}</small>
//                       <h4>{story.title}</h4>
//                     </div>
//                     <label className="priority-control">
//                       <span>Approval status</span>
//                       <select
//                         value={story.status}
//                         onChange={event => updateStoryStatus(story.id, event.target.value)}
//                         aria-label={`Approval status for ${story.title}`}
//                       >
//                         <option>Draft</option>
//                         <option>Reviewed</option>
//                         <option>Approved</option>
//                       </select>
//                     </label>
//                     <label className="priority-control">
//                       <span>Priority</span>
//                       <select
//                         value={story.priority}
//                         onChange={event => setPriorityOverrides(current => ({
//                           ...current,
//                           [story.id]: event.target.value
//                         }))}
//                         aria-label={`Priority for ${story.title}`}
//                       >
//                         <option>Must Have</option>
//                         <option>Should Have</option>
//                         <option>Nice to Have</option>
//                       </select>
//                     </label>
//                   </div>

//                   <p className="hint">Why this priority: {story.priorityReason}</p>
//                   <label className="story-field-label">User story</label>
//                   <textarea
//                     className="story-editor"
//                     value={story.userStory}
//                     onChange={event => updateStory(story.id, 'userStory', event.target.value)}
//                     aria-label={`User story for ${story.title}`}
//                   />

//                   <label className="story-field-label">Draft acceptance criteria</label>
//                   <ol className="acceptance-list">
//                     {story.acceptanceCriteria.map((criterion, criterionIndex) => (
//                       <li key={criterionIndex}>
//                         <input
//                           value={criterion}
//                           onChange={event => {
//                             const next = [...story.acceptanceCriteria];
//                             next[criterionIndex] = event.target.value;
//                             updateStory(story.id, 'acceptanceCriteria', next);
//                           }}
//                           aria-label={`Acceptance criterion ${criterionIndex + 1} for ${story.title}`}
//                         />
//                       </li>
//                     ))}
//                   </ol>

//                   <blockquote>{story.evidence}</blockquote>
//                 </article>
//               )) : (
//                 <p className="hint">
//                   No confirmed findings are available yet. Analyse a request with explicit requirements to generate draft user stories.
//                 </p>
//               )}

//               <p className="backlog-disclaimer">
//                 Priorities are heuristic suggestions, not commitments. User stories and acceptance criteria are editable drafts; they do not add new requirements to the client's scope.
//               </p>
//             </section>

//             <div className="cols">
//               <section className="card">
//                 <small>07 / CLARIFICATION</small>
//                 <h3>Questions for the client</h3>
//                 <ol>
//                   {(data.questions || []).map((question, index) => (
//                     <li key={index}>{question}</li>
//                   ))}
//                 </ol>
//               </section>

//               <section className="card">
//                 <small>08 / DELIVERY</small>
//                 <h3>Suggested checklist</h3>
//                 <ul>
//                   {(data.checklist || []).map((item, index) => (
//                     <li key={index}>{item}</li>
//                   ))}
//                 </ul>
//               </section>
//             </div>

//             <section className="card">
//               <div className="head">
//                 <div>
//                   <small>09 / GENERATED OUTPUT</small>
//                   <h3>Editable project brief</h3>
//                 </div>
//                 <div className="output-actions">
//                   <button className="ghost" onClick={() => navigator.clipboard.writeText(brief)}>
//                     <Copy size={14} /> Copy
//                   </button>
//                   <button className="ghost" onClick={exportBrief}>
//                     <Download size={14} /> Export
//                   </button>
//                 </div>
//               </div>
//               <textarea
//                 className="editor"
//                 value={brief}
//                 onChange={event => setBrief(event.target.value)}
//                 aria-label="Editable project brief"
//               />
//             </section>
//           </section>
//         ) : (
//           <div className="empty">
//             Your project clarity report will appear here once you analyse a request.
//           </div>
//         )}
//       </main>

//       <footer>BriefReady · Clarity before code.</footer>
//     </div>
//   );
// }

// createRoot(document.getElementById('root')).render(<App />);

import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Sparkles,
  Copy,
  Download,
  ArrowRight,
  FileText,
  RefreshCw,
} from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const sample =
  'Build a website for a small bakery. Customers should be able to browse cakes and order online. It should look modern and work on mobile. We need it before next month. Include payment.';

function App() {
  const [request, setRequest] = useState(sample);
  const [data, setData] = useState(null);
  const [brief, setBrief] = useState('');
  const [answers, setAnswers] = useState({});
  // Keep every submitted client clarification, even after the backend generates new questions.
  const [clarificationHistory, setClarificationHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('All');
  const [projectName, setProjectName] = useState('Untitled project');
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [savedProjects, setSavedProjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem('briefready.projects') || '[]'); }
    catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem('briefready.projects', JSON.stringify(savedProjects)); }
    catch { setError('Could not save workspace in this browser. Check available browser storage.'); }
  }, [savedProjects]);

  async function analyse(includeClarifications = false) {
    setLoading(true);
    setError('');

    // Start with previously submitted answers, then add/update answers from the
    // currently visible questions. This prevents earlier answers disappearing
    // when a re-analysis produces a shorter or different question list.
    const clarificationMap = new Map(
      (includeClarifications ? clarificationHistory : []).map((item) => [item.question, item])
    );

    if (includeClarifications && data) {
      (data.questions || []).forEach((question) => {
        const answer = (answers[question] || '').trim();
        if (answer) {
          clarificationMap.set(question, {
            question,
            answer,
            source: 'CLIENT_CLARIFICATION',
          });
        }
      });
    }

    const clarifications = includeClarifications
      ? Array.from(clarificationMap.values())
      : [];

    try {
      const response = await fetch(`${API}/api/analyse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestText: request,
          clarifications,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || result.error || 'Analysis failed');
      }

      setData(result);
      setBrief(result.brief || '');
      if (includeClarifications) {
        setClarificationHistory(clarifications);
      } else {
        setClarificationHistory([]);
        setAnswers({});
      }
      setTab('All');
    } catch (err) {
      setError(
        `${err.message} — make sure the Spring Boot backend is running and the frontend API URL is correct.`
      );
    } finally {
      setLoading(false);
    }
  }

  function saveProject() {
    if (!data) return;
    const id = currentProjectId || `project-${Date.now()}`;
    const project = {
      id,
      name: projectName.trim() || 'Untitled project',
      request,
      data,
      brief,
      answers,
      clarificationHistory,
      updatedAt: new Date().toISOString(),
    };
    setSavedProjects((current) => [project, ...current.filter((item) => item.id !== id)]);
    setCurrentProjectId(id);
    setProjectName(project.name);
    setError('');
  }

  function openProject(project) {
    setCurrentProjectId(project.id);
    setProjectName(project.name || 'Untitled project');
    setRequest(project.request || '');
    setData(project.data || null);
    setBrief(project.brief || project.data?.brief || '');
    setAnswers(project.answers || {});
    setClarificationHistory(project.clarificationHistory || []);
    setTab('All');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteProject(id) {
    setSavedProjects((current) => current.filter((item) => item.id !== id));
    if (currentProjectId === id) setCurrentProjectId(null);
  }

  function newProject() {
    setCurrentProjectId(null);
    setProjectName('Untitled project');
    setRequest('');
    setData(null);
    setBrief('');
    setAnswers({});
    setClarificationHistory([]);
    setError('');
  }

  const lists = useMemo(() => {
    if (!data) return {};
    const confirmed = data.confirmed || [];
    const unclear = data.unclear || [];
    const missing = data.missing || [];
    return {
      All: [...confirmed, ...unclear, ...missing],
      Confirmed: confirmed,
      Unclear: unclear,
      Missing: missing,
    };
  }, [data]);

  function updateAnswer(question, answer) {
    setAnswers((current) => ({ ...current, [question]: answer }));
  }

  function exportPDF() {
    // The browser's print dialog can save this dedicated report layout as PDF.
    window.print();
  }

  function exportBrief() {
    const blob = new Blob([brief], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'BriefReady-Project-Brief.md';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(brief);
    } catch {
      setError('Clipboard access was blocked. Select and copy the brief manually.');
    }
  }

  const unansweredCount = (data?.questions || []).filter(
    (question) => !(answers[question] || '').trim()
  ).length;

  return (
    <div className="wrap">
      <header>
        <div className="logo"><Sparkles /></div>
        <b>Brief<span>Ready</span></b>
        <small>REQUIREMENT INTELLIGENCE</small>
      </header>

      <main>
        <div className="hero">
          <label>FROM AMBIGUITY TO CLARITY</label>
          <h1>Turn vague requests into<br /><em>build-ready briefs.</em></h1>
          <p>
            Paste a client request. Find what is clear, what needs clarification,
            and what is missing — before development begins.
          </p>
        </div>

        <section className="card">
          <div className="head">
            <div>
              <small>01 / INPUT</small>
              <h2>Client project request</h2>
            </div>
            <button className="ghost" onClick={() => setRequest(sample)}>
              Load example
            </button>
          </div>

          <textarea
            value={request}
            onChange={(event) => setRequest(event.target.value)}
            aria-label="Client project request"
            placeholder="Describe the client's project..."
          />

          <div className="foot">
            <span>{request.length} characters · Minimum 20</span>
            <button
              className="primary"
              disabled={loading || request.trim().length < 20}
              onClick={() => analyse(false)}
            >
              {loading ? 'Analysing…' : <>Analyse request <ArrowRight size={16} /></>}
            </button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </section>

        <section className="card workspace-card">
          <div className="head">
            <div>
              <small>WORKSPACE / LOCAL PROJECTS</small>
              <h3>Persistent project workspace</h3>
            </div>
            <span className="hint">{savedProjects.length} saved</span>
          </div>
          <p className="hint">Save a project to keep its request, analysis, clarification answers and editable brief in this browser.</p>
          <div className="workspace-controls">
            <input
              className="project-name"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              aria-label="Project name"
              placeholder="Enter project name"
            />
            <button className="primary" disabled={!data || loading} onClick={saveProject}>
              <FileText size={15} /> {currentProjectId ? 'Update saved project' : 'Save project'}
            </button>
            <button className="ghost" onClick={newProject}>New project</button>
          </div>
          {savedProjects.length > 0 && (
            <div className="saved-project-list">
              {savedProjects.map((project) => (
                <div className="saved-project" key={project.id}>
                  <div>
                    <b>{project.name}</b>
                    <small>Updated {new Date(project.updatedAt).toLocaleString()}</small>
                  </div>
                  <div className="saved-project-actions">
                    <button className="ghost" onClick={() => openProject(project)}>Open</button>
                    <button className="ghost danger-button" onClick={() => deleteProject(project.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="hint">Storage is local to this browser and device. Clearing browser site data will remove saved projects.</p>
        </section>

        {data ? (
          <section className="results">
            <div className="head">
              <div>
                <small>02 / ANALYSIS</small>
                <h2>{data.projectTitle}</h2>
              </div>
              <span className="done">✓ Analysis complete</span>
            </div>

            <div className="stats">
              <div>✓ <b>{(data.confirmed || []).length}</b><small>Confirmed</small></div>
              <div>⚠ <b>{(data.unclear || []).length}</b><small>Unclear</small></div>
              <div>× <b>{(data.missing || []).length}</b><small>Missing</small></div>
              <div>？ <b>{(data.questions || []).length}</b><small>Questions</small></div>
            </div>

            <section className="card">
              <small>03 / FINDINGS</small>
              <h3>Requirement breakdown</h3>
              <nav>
                {Object.keys(lists).map((name) => (
                  <button
                    key={name}
                    className={tab === name ? 'selected' : ''}
                    onClick={() => setTab(name)}
                  >
                    {name}
                  </button>
                ))}
              </nav>

              {(lists[tab] || []).length ? (lists[tab] || []).map((finding) => (
                <article key={finding.id || `${finding.title}-${finding.category}`}>
                  <b>
                    {finding.title} <i className={finding.category}>{finding.category}</i>
                  </b>
                  <p>{finding.detail}</p>
                  <blockquote>{finding.evidence}</blockquote>
                </article>
              )) : (
                <p className="hint">No findings in this category.</p>
              )}
              <p className="hint">
                Evidence should be traceable to the original request or a separately
                labelled client clarification. Missing items are not assumed requirements.
              </p>
            </section>

            <section className="card">
              <div className="head">
                <div>
                  <small>04 / CLIENT CLARIFICATION</small>
                  <h3>Answer the open questions</h3>
                </div>
                <span>{unansweredCount} unanswered</span>
              </div>
              <p className="hint">
                Enter the client's answers below. Only non-empty answers are sent to
                the backend, separately from the original request.
              </p>
              {(data.questions || []).length ? (data.questions || []).map((question, index) => (
                <label className="clarification-field" key={`${index}-${question}`}>
                  <b>{index + 1}. {question}</b>
                  <textarea
                    rows={2}
                    value={answers[question] || ''}
                    onChange={(event) => updateAnswer(question, event.target.value)}
                    placeholder="Enter the client's exact answer..."
                  />
                </label>
              )) : (
                <p className="hint">No open clarification questions were generated.</p>
              )}
              <div className="foot">
                <span>Original request remains unchanged</span>
                <button
                  className="primary"
                  disabled={loading || !(data.questions || []).some((q) => (answers[q] || '').trim())}
                  onClick={() => analyse(true)}
                >
                  <RefreshCw size={15} /> {loading ? 'Updating…' : 'Apply answers & re-analyse'}
                </button>
              </div>
            </section>

            <div className="cols">
              <section className="card">
                <small>05 / DELIVERY</small>
                <h3>Suggested checklist</h3>
                <ul>
                  {(data.checklist || []).map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </section>
              <section className="card">
                <small>06 / PROJECT RISK</small>
                <h3>{data.riskReport?.level || 'Not assessed'} risk</h3>
                {data.riskReport && (
                  <>
                    <p><strong>{data.riskReport.score}/100</strong> · Heuristic risk indicator</p>
                    <p>{data.riskReport.summary}</p>
                    {(data.riskReport.risks || []).map((risk, index) => (
                      <article key={`${risk.title}-${index}`}>
                        <b>{risk.title} <i>{risk.level}</i></b>
                        <p>{risk.reason}</p>
                        <p><strong>Suggested action:</strong> {risk.mitigation}</p>
                      </article>
                    ))}
                  </>
                )}
              </section>
            </div>

            <section className="card">
              <div className="head">
                <div>
                  <small>07 / GENERATED OUTPUT</small>
                  <h3>Editable project brief</h3>
                </div>
                <div className="output-actions">
                  <button className="ghost" onClick={copyBrief}><Copy size={14} /> Copy</button>
                  <button className="ghost" onClick={exportBrief}><Download size={14} /> Export .md</button>
                  <button className="primary" onClick={exportPDF}><FileText size={14} /> Export professional PDF</button>
                </div>
              </div>
              <textarea
                className="editor"
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                aria-label="Editable project brief"
              />
            </section>
          </section>
        ) : (
          <div className="empty">
            Your project clarity report will appear here once you analyse a request.
          </div>
        )}
      </main>

      {data && (
        <div className="print-report" aria-hidden="true">
          <div className="print-cover">
            <div className="print-brand">BRIEFREADY <span> / REQUIREMENT INTELLIGENCE</span></div>
            <p className="print-kicker">PROJECT REQUIREMENTS REPORT</p>
            <h1>{projectName || data.projectTitle || 'Project Brief'}</h1>
            <p className="print-subtitle">From client request to a build-ready project brief</p>
            <div className="print-meta">
              <div><small>PROJECT</small><b>{data.projectTitle || projectName}</b></div>
              <div><small>GENERATED</small><b>{new Date().toLocaleDateString()}</b></div>
              <div><small>READINESS INDICATOR</small><b>{data.riskReport?.score ?? '—'}/100 risk score</b></div>
            </div>
          </div>
          <section className="print-section">
            <h2>01. Executive overview</h2>
            <div className="print-stats">
              <div><b>{(data.confirmed || []).length}</b><span>Confirmed</span></div>
              <div><b>{(data.unclear || []).length}</b><span>Unclear</span></div>
              <div><b>{(data.missing || []).length}</b><span>Missing</span></div>
              <div><b>{(data.questions || []).length}</b><span>Open questions</span></div>
            </div>
            <p>{data.riskReport?.summary || 'This report organises the requirements identified from the client request and submitted clarifications.'}</p>
          </section>
          <section className="print-section">
            <h2>02. Original client request</h2>
            <p className="print-preserve">{request}</p>
          </section>
          <section className="print-section">
            <h2>03. Requirement findings</h2>
            {[['Confirmed', data.confirmed || []], ['Unclear', data.unclear || []], ['Missing', data.missing || []]].map(([group, items]) => (
              <div className="print-group" key={group}>
                <h3>{group} ({items.length})</h3>
                {items.length ? items.map((item, index) => (
                  <div className="print-item" key={`${group}-${item.id || index}`}>
                    <b>{item.title || item.category || `Finding ${index + 1}`}</b>
                    <p>{item.detail}</p>
                    {item.evidence && <small>Evidence: {item.evidence}</small>}
                  </div>
                )) : <p>None identified.</p>}
              </div>
            ))}
          </section>
          <section className="print-section">
            <h2>04. Client clarifications</h2>
            {(clarificationHistory || []).length ? clarificationHistory.map((item, index) => (
              <div className="print-item" key={`clarification-${index}`}>
                <b>Q: {item.question}</b>
                <p>A: {item.answer}</p>
                <small>Source: Client clarification</small>
              </div>
            )) : <p>No client clarifications have been recorded.</p>}
          </section>
          <section className="print-section">
            <h2>05. Delivery checklist</h2>
            {(data.checklist || []).length ? <ul>{data.checklist.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p>No checklist items generated.</p>}
          </section>
          <section className="print-section">
            <h2>06. Risk assessment</h2>
            {data.riskReport ? (
              <>
                <p><b>{data.riskReport.level} risk · {data.riskReport.score}/100</b></p>
                <p>{data.riskReport.summary}</p>
                {(data.riskReport.risks || []).map((risk, index) => (
                  <div className="print-item" key={`risk-${index}`}>
                    <b>{risk.title} — {risk.level}</b>
                    <p>{risk.reason}</p>
                    <small>Suggested action: {risk.mitigation}</small>
                  </div>
                ))}
                <p className="print-note">The risk score is a heuristic indicator to support review. It is not a probability of project failure.</p>
              </>
            ) : <p>No risk assessment is available.</p>}
          </section>
          <section className="print-section print-brief">
            <h2>07. Editable project brief</h2>
            <pre>{brief}</pre>
          </section>
          <div className="print-footer">BriefReady · Clarity before code. · Generated from the information available in this workspace.</div>
        </div>
      )}
      <footer>BriefReady · Clarity before code.</footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
