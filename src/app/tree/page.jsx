'use client';

import React, { useState, useMemo } from 'react';
import { Check, ChevronDown, Target, Circle } from 'lucide-react';

const phaseData = [
  {
    id: 0,
    title: 'Foundations',
    focus: 'Understand the tools; get data flowing from the database to the screen, once.',
    tasks: [
      'Learn React fundamentals',
      'Learn Next.js App Router basics',
      'Run GradeFlow and tour it',
      'Set up design tokens',
      'Set up Supabase + Prisma',
    ],
    milestone: 'One piece of data from Supabase shows on a Next.js page.',
  },
  {
    id: 1,
    title: 'Vertical slice',
    focus: 'One real feature working: screen → database → screen, on fake data.',
    tasks: ['Container skeleton', 'Roster (Person + Enrollment)', 'Bucket tree + weights'],
    milestone: "You can set up a course's grade structure as a clean nested tree.",
  },
  {
    id: 2,
    title: 'First score source',
    focus: 'A score goes in → pools into a bucket → rolls up to a grade. The spine is alive.',
    tasks: ['Attendance data + marking', 'Attendance pooling math', 'The roll-up', 'Status hints'],
    milestone: 'A real, minimal working gradebook. The spine works.',
  },
  {
    id: 3,
    title: 'Richer score sources',
    focus: 'The pipeline exists — feed it from fancier machines.',
    tasks: ['Manual scored items', 'Rubric template', 'Rubric grading'],
    milestone: 'All three score sources flow into one roll-up.',
  },
  {
    id: 4,
    title: 'Convenience & polish',
    focus: 'Make data in and out painless.',
    tasks: [
      'JSON roster import',
      'Per-student feedback notes',
      'Export to CSV',
      'Printable grade slip',
      'At-risk students view',
      'Visual polish pass',
    ],
    milestone: 'Data flows in and out easily; the app is pleasant to use.',
  },
  {
    id: 5,
    title: 'Hardening',
    focus: 'Make it safe to hold real student records.',
    tasks: ['Teacher login + lockdown', 'Soft delete / undo', 'Grade-change history', 'Backups'],
    milestone: 'Locked, recoverable, auditable. Safe for real records.',
  },
  {
    id: 6,
    title: 'Go live',
    focus: 'Ship it, use it, fix what real use reveals.',
    tasks: ['Deploy to Vercel', 'Import real students', 'Fix what real use reveals'],
    milestone: "You're using your own gradebook in your real classroom.",
  },
  {
    id: 7,
    title: 'Exam portal',
    focus: 'Build only after the gradebook is solid and in real use.',
    tasks: ['AI quiz maker', 'Student quiz-join', 'Anti-cheat', 'Quiz scores feed the ledger'],
    milestone: 'Exam portal complete and integrated.',
  },
];

const STORAGE_KEY = 'gradeflowTreeProgress';

const buildDefaultPhases = () =>
  phaseData.map((phase) => ({
    ...phase,
    tasks: phase.tasks.map((task) => ({ text: task, completed: false })),
  }));

const buildInitialPhases = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return phaseData.map((phase) => {
          const savedPhase = parsed.find((p) => p.id === phase.id);
          return {
            ...phase,
            tasks: phase.tasks.map((taskText, i) => ({
              text: taskText,
              completed: savedPhase?.tasks?.[i]?.completed ?? false,
            })),
          };
        });
      } catch (err) {
        // fall through to default
      }
    }
  }
  return buildDefaultPhases();
};

const getProgressColor = (progress) => {
  if (progress === 0) return '#3A5A74';
  if (progress === 100) return '#5EC9A3';
  if (progress < 50) return '#D9A441';
  return '#9BC56B';
};

const PhaseNode = ({ progress, isCurrent, isComplete }) => {
  const ringColor = getProgressColor(progress);
  return (
    <div
      className={`phase-node ${isCurrent ? 'phase-node-pulse' : ''}`}
      style={{
        background:
          progress === 0
            ? 'var(--track)'
            : `conic-gradient(${ringColor} ${progress * 3.6}deg, var(--track) 0deg)`,
        '--ring': ringColor,
      }}
    >
      <div className="phase-node-inner">
        {isComplete ? (
          <Check size={15} strokeWidth={3.5} color={ringColor} />
        ) : (
          <span className="phase-node-label" style={{ color: progress === 0 ? 'var(--text-faint)' : ringColor }}>
            {Math.round(progress)}
          </span>
        )}
      </div>
    </div>
  );
};

const PhaseCard = ({ phase, index, isExpanded, isCurrent, onToggle, onToggleTask }) => {
  const completed = phase.tasks.filter((t) => t.completed).length;
  const total = phase.tasks.length;
  const progress = total === 0 ? 0 : (completed / total) * 100;
  const isComplete = completed === total;
  const barColor = getProgressColor(progress);

  return (
    <div className="timeline-row" style={{ '--stagger': `${index * 55}ms` }}>
      <div className="timeline-marker">
        <PhaseNode progress={progress} isCurrent={isCurrent} isComplete={isComplete} />
      </div>

      <div
        className={`phase-card ${isCurrent ? 'phase-card-current' : ''} ${
          isComplete ? 'phase-card-done' : ''
        }`}
      >
        <button className="phase-header" onClick={onToggle} aria-expanded={isExpanded}>
          <div className="phase-header-text">
            <div className="phase-title-row">
              <span className="phase-index">Phase {phase.id}</span>
              {isCurrent && !isComplete && <span className="current-badge">In progress</span>}
              {isComplete && <span className="done-badge">Done</span>}
            </div>
            <h3 className="phase-title">{phase.title}</h3>
            <p className="phase-focus">{phase.focus}</p>
          </div>

          <div className="phase-header-meta">
            <div className="phase-meta-stack">
              <span className="phase-progress-count">
                {completed}<span className="count-sep">/</span>{total}
              </span>
              <div className="phase-progress-track">
                <div
                  className="phase-progress-fill"
                  style={{ width: `${progress}%`, background: barColor }}
                />
              </div>
            </div>
            <ChevronDown size={18} className={`chevron ${isExpanded ? 'chevron-open' : ''}`} />
          </div>
        </button>

        <div className={`task-collapse ${isExpanded ? 'task-collapse-open' : ''}`}>
          <div className="task-collapse-inner">
            <ul className="task-list">
              {phase.tasks.map((task, taskIdx) => (
                <li key={taskIdx}>
                  <button
                    className={`task-item ${task.completed ? 'task-item-done' : ''}`}
                    onClick={() => onToggleTask(phase.id, taskIdx)}
                  >
                    <span className={`task-checkbox ${task.completed ? 'task-checkbox-done' : ''}`}>
                      {task.completed && <Check size={12} strokeWidth={3.5} />}
                    </span>
                    <span className="task-text">{task.text}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="milestone">
              <Target size={15} className="milestone-icon" />
              <div>
                <span className="milestone-label">Milestone</span>
                <p className="milestone-text">{phase.milestone}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function GradeFlowRoadmap() {
  const [phases, setPhases] = useState(buildInitialPhases);
  const [expanded, setExpanded] = useState(() => {
    const initial = buildInitialPhases();
    const current = initial.findIndex((p) => p.tasks.some((t) => !t.completed));
    const currentId = current === -1 ? initial[initial.length - 1].id : initial[current].id;
    return new Set([currentId]);
  });

  const toggleTask = (phaseId, taskIndex) => {
    setPhases((prev) => {
      const next = prev.map((p, i) =>
        i === phaseId
          ? {
              ...p,
              tasks: p.tasks.map((t, ti) =>
                ti === taskIndex ? { ...t, completed: !t.completed } : t
              ),
            }
          : p
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const togglePhase = (phaseId) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(phaseId)) next.delete(phaseId);
      else next.add(phaseId);
      return next;
    });
  };

  const stats = useMemo(() => {
    let totalTasks = 0;
    let doneTasks = 0;
    let donePhases = 0;
    phases.forEach((p) => {
      totalTasks += p.tasks.length;
      const done = p.tasks.filter((t) => t.completed).length;
      doneTasks += done;
      if (done === p.tasks.length) donePhases += 1;
    });
    return {
      totalTasks,
      doneTasks,
      donePhases,
      overall: totalTasks === 0 ? 0 : (doneTasks / totalTasks) * 100,
    };
  }, [phases]);

  const currentPhaseId = useMemo(() => {
    const idx = phases.findIndex((p) => p.tasks.some((t) => !t.completed));
    return idx === -1 ? phases[phases.length - 1].id : phases[idx].id;
  }, [phases]);

  const currentPhase = phases.find((p) => p.id === currentPhaseId);
  const nextTask = currentPhase?.tasks.find((t) => !t.completed)?.text ?? 'All done — ship it!';

  return (
    <div className="roadmap-page">
      <style>{`
        :root {
          --bg: #0B141B;
          --bg-grain: #0E1922;
          --surface: #13212E;
          --surface-2: #182B3A;
          --border: #213A4F;
          --border-soft: #1B2E3F;
          --track: #1E3346;
          --accent: #5B8AAE;
          --accent-deep: #456882;
          --highlight: #D2C1B6;
          --text: #ECF1F5;
          --text-muted: #8499AB;
          --text-faint: #5A6E7E;
          --done: #5EC9A3;
        }

        * { box-sizing: border-box; }

        .roadmap-page {
          background:
            radial-gradient(1200px 600px at 80% -10%, rgba(91, 138, 174, 0.10), transparent 60%),
            radial-gradient(900px 500px at -10% 10%, rgba(210, 193, 182, 0.05), transparent 55%),
            var(--bg);
          color: var(--text);
          min-height: 100vh;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          font-variant-numeric: tabular-nums;
          padding: 3.5rem 1.5rem 6rem;
          -webkit-font-smoothing: antialiased;
        }

        .roadmap-container {
          max-width: 780px;
          margin: 0 auto;
        }

        /* ---------- Header ---------- */
        .roadmap-header { margin-bottom: 2.75rem; }

        .roadmap-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--accent);
          margin: 0 0 0.9rem;
        }
        .roadmap-eyebrow::before {
          content: '';
          width: 22px;
          height: 1px;
          background: var(--accent);
          opacity: 0.6;
        }

        .roadmap-title {
          font-size: clamp(30px, 5.5vw, 42px);
          font-weight: 700;
          letter-spacing: -0.025em;
          line-height: 1.05;
          margin: 0 0 0.6rem;
        }
        .roadmap-title .title-flow {
          background: linear-gradient(100deg, var(--text) 30%, var(--highlight));
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .roadmap-subtitle {
          font-size: 14px;
          color: var(--text-muted);
          margin: 0 0 2rem;
          max-width: 48ch;
          line-height: 1.6;
        }

        /* ---------- Overview card ---------- */
        .overview-card {
          position: relative;
          background:
            linear-gradient(180deg, var(--surface-2), var(--surface));
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 1.4rem 1.6rem;
          display: grid;
          grid-template-columns: auto 1fr;
          gap: 1.4rem 1.6rem;
          align-items: center;
          overflow: hidden;
        }
        .overview-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(255,255,255,0.03), transparent 40%);
          pointer-events: none;
        }

        .overview-ring {
          position: relative;
          width: 78px;
          height: 78px;
          border-radius: 50%;
          flex-shrink: 0;
          background: conic-gradient(var(--highlight) calc(var(--overall) * 3.6deg), var(--track) 0deg);
          transition: background 0.9s cubic-bezier(0.4,0,0.2,1);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .overview-ring::after {
          content: '';
          position: absolute;
          inset: 7px;
          border-radius: 50%;
          background: var(--surface);
        }
        .overview-ring-value {
          position: relative;
          font-size: 19px;
          font-weight: 700;
          letter-spacing: -0.02em;
        }
        .overview-ring-value span { font-size: 11px; color: var(--text-muted); font-weight: 600; }

        .overview-body { min-width: 0; }
        .overview-stats-main {
          font-size: 17px;
          font-weight: 600;
          letter-spacing: -0.01em;
          margin: 0 0 0.15rem;
        }
        .overview-stats-sub { font-size: 13px; color: var(--text-muted); }

        .overview-next {
          grid-column: 1 / -1;
          margin-top: 0.2rem;
          padding-top: 1.15rem;
          border-top: 1px solid var(--border-soft);
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }
        .overview-next-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--highlight);
          box-shadow: 0 0 0 4px rgba(210,193,182,0.12);
          flex-shrink: 0;
        }
        .overview-next-label {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--text-faint);
        }
        .overview-next-text {
          font-size: 13.5px;
          font-weight: 500;
          color: var(--highlight);
        }

        /* ---------- Timeline ---------- */
        .timeline { position: relative; margin-top: 2.5rem; }

        .timeline-track {
          position: absolute;
          left: 22px;
          top: 26px;
          bottom: 26px;
          width: 2px;
          background: var(--track);
          border-radius: 2px;
        }
        .timeline-track-fill {
          position: absolute;
          left: 22px;
          top: 26px;
          width: 2px;
          background: linear-gradient(to bottom, var(--accent), var(--done));
          border-radius: 2px;
          transition: height 0.9s cubic-bezier(0.4,0,0.2,1);
          box-shadow: 0 0 12px rgba(94,201,163,0.3);
        }

        .timeline-row {
          display: flex;
          gap: 1rem;
          position: relative;
          margin-bottom: 0.85rem;
          opacity: 0;
          animation: fade-in-up 0.55s cubic-bezier(0.4,0,0.2,1) forwards;
          animation-delay: var(--stagger);
        }
        .timeline-row:last-child { margin-bottom: 0; }

        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .timeline-marker {
          flex-shrink: 0;
          width: 46px;
          padding-top: 14px;
          z-index: 1;
        }

        /* ---------- Node ---------- */
        .phase-node {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.7s cubic-bezier(0.4,0,0.2,1);
        }
        .phase-node-pulse { animation: node-pulse 2.6s ease-in-out infinite; }
        @keyframes node-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(91,138,174,0.0); }
          50% { box-shadow: 0 0 0 5px rgba(91,138,174,0.14); }
        }
        .phase-node-inner {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--bg-grain);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .phase-node-label { font-size: 11px; font-weight: 700; letter-spacing: -0.02em; }

        /* ---------- Card ---------- */
        .phase-card {
          flex: 1;
          background: var(--surface);
          border: 1px solid var(--border-soft);
          border-radius: 16px;
          overflow: hidden;
          transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
        }
        .phase-card:hover {
          border-color: var(--border);
          box-shadow: 0 12px 30px -16px rgba(0,0,0,0.7);
          transform: translateY(-1px);
        }
        .phase-card-current {
          border-color: var(--accent-deep);
          box-shadow: 0 0 0 1px rgba(69,104,130,0.5), 0 14px 34px -18px rgba(69,104,130,0.55);
        }
        .phase-card-done { opacity: 0.82; }
        .phase-card-done:hover { opacity: 1; }

        .phase-header {
          width: 100%;
          background: none;
          border: none;
          color: inherit;
          font-family: inherit;
          text-align: left;
          cursor: pointer;
          padding: 1.15rem 1.3rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }

        .phase-header-text { min-width: 0; }
        .phase-title-row {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          margin-bottom: 0.35rem;
        }
        .phase-index {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--text-faint);
        }
        .current-badge {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--bg);
          background: var(--highlight);
          padding: 0.16rem 0.5rem;
          border-radius: 999px;
        }
        .done-badge {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--done);
          background: rgba(94,201,163,0.12);
          border: 1px solid rgba(94,201,163,0.25);
          padding: 0.14rem 0.5rem;
          border-radius: 999px;
        }
        .phase-title {
          font-size: 16.5px;
          font-weight: 600;
          margin: 0 0 0.3rem;
          letter-spacing: -0.015em;
        }
        .phase-focus {
          font-size: 13px;
          color: var(--text-muted);
          margin: 0;
          line-height: 1.5;
          display: none;
        }
        @media (min-width: 560px) { .phase-focus { display: block; } }

        .phase-header-meta {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          flex-shrink: 0;
        }
        .phase-meta-stack {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.4rem;
        }
        .phase-progress-count {
          font-size: 13px;
          font-weight: 600;
          color: var(--text);
        }
        .count-sep { color: var(--text-faint); margin: 0 1px; }
        .phase-progress-track {
          width: 60px;
          height: 5px;
          border-radius: 999px;
          background: var(--track);
          overflow: hidden;
          display: none;
        }
        @media (min-width: 460px) { .phase-progress-track { display: block; } }
        .phase-progress-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.55s cubic-bezier(0.4,0,0.2,1), background 0.55s ease;
        }
        .chevron { color: var(--text-faint); transition: transform 0.3s ease, color 0.2s ease; flex-shrink: 0; }
        .chevron-open { transform: rotate(180deg); color: var(--text); }

        /* ---------- Collapsible tasks ---------- */
        .task-collapse {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 0.35s cubic-bezier(0.4,0,0.2,1);
        }
        .task-collapse-open { grid-template-rows: 1fr; }
        .task-collapse-inner { overflow: hidden; min-height: 0; }

        .task-list {
          list-style: none;
          margin: 0;
          padding: 0.2rem 1.3rem 0.6rem;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .task-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 0.7rem;
          background: var(--surface-2);
          border: 1px solid transparent;
          border-radius: 10px;
          padding: 0.65rem 0.8rem;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          color: var(--text);
          cursor: pointer;
          text-align: left;
          transition: background 0.18s ease, border-color 0.18s ease, opacity 0.2s ease;
        }
        .task-item:hover { border-color: var(--accent-deep); background: #1C3142; }
        .task-item-done { opacity: 0.5; }
        .task-item-done .task-text { text-decoration: line-through; text-decoration-color: var(--text-faint); }

        .task-checkbox {
          width: 19px;
          height: 19px;
          flex-shrink: 0;
          border-radius: 6px;
          border: 2px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--bg);
          transition: background 0.18s ease, border-color 0.18s ease, transform 0.15s ease;
        }
        .task-item:active .task-checkbox { transform: scale(0.85); }
        .task-checkbox-done { background: var(--done); border-color: var(--done); }
        .task-text { flex: 1; }

        /* ---------- Milestone ---------- */
        .milestone {
          margin: 0.25rem 1.3rem 1.15rem;
          padding: 0.85rem 1rem;
          border-radius: 11px;
          background: rgba(210, 193, 182, 0.06);
          border: 1px solid rgba(210, 193, 182, 0.16);
          display: flex;
          gap: 0.7rem;
          align-items: flex-start;
        }
        .milestone-icon { color: var(--highlight); flex-shrink: 0; margin-top: 1px; }
        .milestone-label {
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--highlight);
        }
        .milestone-text { font-size: 13px; color: var(--text); margin: 0.22rem 0 0; line-height: 1.5; }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.001ms !important;
            transition-duration: 0.001ms !important;
          }
        }
      `}</style>

      <div className="roadmap-container">
        <header className="roadmap-header">
          <p className="roadmap-eyebrow">GradeFlow · Build Plan</p>
          <h1 className="roadmap-title">
            Development <span className="title-flow">roadmap</span>
          </h1>
          <p className="roadmap-subtitle">
            Eight phases, one step at a time. Track whats done, see whats next, and keep the
            milestone in view.
          </p>

          <div className="overview-card" style={{ '--overall': stats.overall }}>
            <div className="overview-ring">
              <span className="overview-ring-value">
                {Math.round(stats.overall)}<span>%</span>
              </span>
            </div>
            <div className="overview-body">
              <p className="overview-stats-main">
                {stats.doneTasks} of {stats.totalTasks} tasks complete
              </p>
              <span className="overview-stats-sub">
                {stats.donePhases} of {phaseData.length} phases finished
              </span>
            </div>
            <div className="overview-next">
              <span className="overview-next-dot" />
              <span className="overview-next-label">Up next</span>
              <span className="overview-next-text">{nextTask}</span>
            </div>
          </div>
        </header>

        <div className="timeline">
          <div className="timeline-track" />
          <div
            className="timeline-track-fill"
            style={{ height: `calc(${stats.overall}% - ${stats.overall === 0 ? 0 : 26}px)` }}
          />

          {phases.map((phase, index) => (
            <PhaseCard
              key={phase.id}
              phase={phase}
              index={index}
              isExpanded={expanded.has(phase.id)}
              isCurrent={phase.id === currentPhaseId}
              onToggle={() => togglePhase(phase.id)}
              onToggleTask={toggleTask}
            />
          ))}
        </div>
      </div>
    </div>
  );
}