"use client";
import { useState } from "react";
import {
  MessageSquare,
  FolderSearch,
  Bot,
  Boxes,
  Activity,
  ShieldCheck,
  LockKeyhole,
  FileText,
  Play,
  Square,
  RotateCcw,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { motion, useReducedMotion } from "framer-motion";
const modules = [
  ["Private chat", MessageSquare],
  ["Knowledge base", FolderSearch],
  ["AI agents", Bot],
  ["Model management", Boxes],
  ["Device monitoring", Activity],
  ["Security center", ShieldCheck],
] as const;
const docs = [
  [
    "Access policy",
    "Workspace access requires approval from the team lead. Operations reviews permissions quarterly.",
  ],
  [
    "Onboarding guide",
    "New colleagues receive a workstation account and a team mentor on their first day.",
  ],
  [
    "Vendor handbook",
    "Supplier onboarding begins with a purchase request and an owner in the procurement team.",
  ],
];
const samples = [
  ["Who approves workspace access?", 0],
  ["What happens on day one?", 1],
  ["How do we onboard a supplier?", 2],
] as const;
const metrics = [32, 39, 35, 48, 42, 53, 62, 49, 57, 54, 66, 59].map(
  (gpu, i) => ({ minute: i, gpu }),
);
function Monitor() {
  const [unit, setUnit] = useState("GPU load");
  const key = unit === "GPU load" ? "%" : " °C";
  return (
    <>
      <div className="metricCards">
        {[
          ["GPU load", "59%"],
          ["VRAM", "18 / 32 GB"],
          ["Temperature", "62 °C"],
          ["First token", "180 ms"],
          ["Throughput", "28 tok/s"],
          ["System health", "Nominal"],
        ].map(([l, v]) => (
          <div key={l}>
            <small>{l}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <label className="inlineLabel">
        History
        <select value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option>GPU load</option>
          <option>Temperature</option>
        </select>
      </label>
      <div className="chartBox">
        <ResponsiveContainer width="100%" height={160}>
          <LineChart
            data={metrics.map((v) => ({
              ...v,
              value:
                unit === "GPU load" ? v.gpu : Math.round(v.gpu * 0.35 + 41),
            }))}
          >
            <CartesianGrid stroke="#deded9" vertical={false} />
            <XAxis dataKey="minute" unit="m" tick={{ fill: "#555552" }} />
            <YAxis unit={key} tick={{ fill: "#555552" }} />
            <Tooltip
              contentStyle={{ background: "#fff", borderColor: "#ccc" }}
            />
            <Line
              type="monotone"
              dataKey="value"
              name={unit}
              stroke="#242424"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
export function PlatformDemo() {
  const [active, setActive] = useState(0),
    [answer, setAnswer] = useState<number | null>(null),
    [doc, setDoc] = useState(0),
    [query, setQuery] = useState(""),
    [run, setRun] = useState(false),
    [model, setModel] = useState("General assistant"),
    [running, setRunning] = useState(true),
    [role, setRole] = useState("Member");
  const reduce = useReducedMotion();
  return (
    <div className="dashboard">
      <div className="dashBar">
        <span>
          <span className="windowDots">● ● ●</span>Forge Workspace
        </span>
        <small>
          <LockKeyhole size={13} />
          Local demo · sample data
        </small>
      </div>
      <div className="dashLayout">
        <div className="dashNav" role="group" aria-label="Platform modules">
          {modules.map(([name, I], i) => (
            <button
              key={name}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
            >
              <I size={17} />
              {name}
            </button>
          ))}
        </div>
        <motion.div
          key={active}
          initial={reduce ? false : { opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="dashContent"
        >
          <span className="mono low">WORKSPACE / LOCAL</span>
          <h3>{modules[active][0]}</h3>
          {active === 0 && (
            <>
              <p>Ask a question about the sample company library.</p>
              <div className="sampleBtns">
                {samples.map(([q], i) => (
                  <button
                    key={q}
                    aria-pressed={answer === i}
                    onClick={() => setAnswer(i)}
                  >
                    {q}
                  </button>
                ))}
              </div>
              {answer !== null ? (
                <div className="answer" aria-live="polite">
                  {docs[answer][1]}
                  <small>Source · {docs[answer][0]}, §1</small>
                </div>
              ) : (
                <div className="emptyDemo">
                  <MessageSquare size={25} />
                  <span>Select a question to start a sample conversation.</span>
                </div>
              )}
            </>
          )}
          {active === 1 && (
            <>
              <label>
                Find a sample document
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search titles"
                />
              </label>
              <div className="sampleBtns">
                {docs.map(
                  ([n], i) =>
                    n.toLowerCase().includes(query.toLowerCase()) && (
                      <button
                        key={n}
                        aria-pressed={doc === i}
                        onClick={() => setDoc(i)}
                      >
                        <FileText size={15} />
                        {n}
                      </button>
                    ),
                )}
              </div>
              {docs.some(([n]) =>
                n.toLowerCase().includes(query.toLowerCase()),
              ) ? (
                docs[doc][0].toLowerCase().includes(query.toLowerCase()) && (
                  <div className="answer">
                    <b>{docs[doc][0]}</b>
                    <p>{docs[doc][1]}</p>
                  </div>
                )
              ) : (
                <p>No matching sample documents.</p>
              )}
            </>
          )}
          {active === 2 && (
            <>
              <p>
                Run the sample onboarding assistant against the internal guide.
              </p>
              <button className="btn secondary" onClick={() => setRun(!run)}>
                {run ? <RotateCcw size={15} /> : <Play size={15} />}{" "}
                {run ? "Reset workflow" : "Run sample workflow"}
              </button>
              {run && (
                <div className="answer" aria-live="polite">
                  <b>Draft onboarding checklist</b>
                  <ol>
                    <li>Prepare workstation account.</li>
                    <li>Assign team mentor.</li>
                    <li>Share first-day access instructions.</li>
                  </ol>
                  <small>Source · Onboarding guide</small>
                </div>
              )}
            </>
          )}
          {active === 3 && (
            <>
              <p>Switch the model profile and control its simulated runtime.</p>
              <label>
                Local model profile
                <select
                  aria-label="Local model profile"
                  value={model}
                  onChange={(e) => {
                    setModel(e.target.value);
                    setRunning(false);
                  }}
                >
                  <option>General assistant</option>
                  <option>Document reasoning</option>
                </select>
              </label>
              <div className="summaryLine">
                <strong>{model}</strong>
                <span>{running ? "Running" : "Stopped"}</span>
              </div>
              <button
                className="btn secondary"
                onClick={() => setRunning(!running)}
              >
                {running ? <Square size={14} /> : <Play size={14} />}{" "}
                {running ? "Stop model" : "Start model"}
              </button>
            </>
          )}
          {active === 4 && <Monitor />}
          {active === 5 && (
            <>
              <p>Inspect the proposed permissions for each sample role.</p>
              <label>
                Role
                <select
                  aria-label="Role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option>Member</option>
                  <option>Administrator</option>
                  <option>Reviewer</option>
                </select>
              </label>
              <dl className="specs">
                {[
                  [
                    "Document access",
                    role === "Administrator"
                      ? "Manage collections"
                      : "Assigned collections",
                  ],
                  [
                    "Model controls",
                    role === "Administrator" ? "Manage" : "View",
                  ],
                  ["Audit logs", role === "Member" ? "Restricted" : "Read"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
