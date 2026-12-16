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
