import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BellRing,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  MessageSquareQuote,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useCareer } from "../store/CareerStore";
import { JOBS } from "../data/workspace";
import { computeSkillLevels, levelLabel, rankJobs, SKILL_LABELS, type JobMatch } from "../lib/scoring";
import { Badge, Button, Card, EmptyState, Modal, ProgressBar, ProgressRing, Tabs } from "../components/ui";
import { DemoNote, PageIntro } from "../components/bits";
import type { InterviewAttempt, Job } from "../types";

export default function Jobs() {
  const { state, dispatch, notify } = useCareer();
  const [filter, setFilter] = useState<"all" | "Internship" | "New grad">("all");
  const [openJob, setOpenJob] = useState<string | null>(null);
  const [interviewJob, setInterviewJob] = useState<string | null>(null);
  const matches = useMemo(() => rankJobs(JOBS, state), [state]);
  const list = matches.filter((m) => filter === "all" || m.job.type === filter);
  const alertJob = state.jobAlert ? matches.find((m) => m.job.id === state.jobAlert) : null;
  const job = matches.find((m) => m.job.id === openJob) ?? null;
  const interview = matches.find((m) => m.job.id === interviewJob) ?? null;
  const attempts = state.interviewAttempts;

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="07 · Internships & Jobs — smart match & prep arena"
        title={
          <>
            Roles ranked by what you can <span className="text-gradient">actually show</span>.
          </>
        }
        description="Every role is fictional sample data. Skill Match is a transparent overlap between the role's requirements and the skills you have demonstrated here — not a hiring prediction."
        aside={
          <Badge tone="muted">
            <ClipboardCheck className="h-3 w-3" aria-hidden="true" /> {attempts.length} mock attempt
            {attempts.length === 1 ? "" : "s"} recorded
          </Badge>
        }
      />

      {alertJob && (
        <Card className="relative overflow-hidden border-cyan-400/30 bg-cyan-500/[0.06] p-4">
          <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-9 w-9 animate-pulse-ring items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/15 text-cyan-200">
              <BellRing className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="label-eyebrow text-cyan-200/80">New match from your 30-day simulation</div>
              <div className="text-[13px] font-medium text-ink">
                {alertJob.job.company} — {alertJob.job.role}
              </div>
              <div className="text-[11.5px] text-ink-faint">
                {alertJob.score}% skill match · {alertJob.job.location} · sample listing
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setOpenJob(alertJob.job.id)}>
              Review match <ArrowRight className="h-3.5 w-3.5" />
            </Button>
            <button
              type="button"
              onClick={() => dispatch({ type: "SET_JOB_ALERT", id: null })}
              aria-label="Dismiss new match alert"
              className="rounded-md p-1 text-ink-faint hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<"all" | "Internship" | "New grad">
          label="Filter roles"
          value={filter}
          onChange={setFilter}
          tabs={[
            { id: "all", label: "All roles" },
            { id: "Internship", label: "Internships" },
            { id: "New grad", label: "New grad" },
          ]}
        />
        <span className="text-[11px] text-ink-faint">
          Sorted by Skill Match · sample data only
        </span>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-5 w-5" />}
          title="No roles in this filter"
          description="Switch to “All roles” to see the six fictional listings in the demo."
          action={
            <Button size="sm" variant="secondary" onClick={() => setFilter("all")}>
              Show all roles
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {list.map((m) => (
            <li key={m.job.id}>
              <Card
                hover
                className={`flex h-full flex-col p-5 ${
                  state.jobAlert === m.job.id ? "border-cyan-400/30 bg-cyan-500/[0.035]" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-indigo-200">
                      <Building2 className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-[14.5px] font-semibold leading-snug">{m.job.role}</h3>
                        {state.jobAlert === m.job.id && <Badge tone="cyan">New</Badge>}
                        {state.profileFocus && m.job.tags?.includes(state.profileFocus) && (
                          <Badge tone="violet">
                            <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> Tailored profile
                          </Badge>
                        )}
                      </div>
                      <div className="text-[11.5px] text-ink-faint">{m.job.company}</div>
                    </div>
                  </div>
                  <ProgressRing value={m.score} size={52} stroke={4} label={`Skill match ${m.score}%`}>
                    <span className="font-mono text-[12px] font-semibold">{m.score}%</span>
                  </ProgressRing>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="h-3 w-3 text-ink-faint" aria-hidden="true" /> {m.job.type}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-ink-faint" aria-hidden="true" /> {m.job.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3 w-3 text-ink-faint" aria-hidden="true" /> {m.job.duration}
                  </span>
                </div>

                <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-relaxed text-ink-muted">{m.job.about}</p>

                <div className="mt-3 flex flex-wrap gap-1">
                  {m.strengths.slice(0, 3).map((s) => (
                    <Badge key={s.skill} tone="success">
                      <Check className="h-2.5 w-2.5" aria-hidden="true" /> {SKILL_LABELS[s.skill]}
                    </Badge>
                  ))}
                  {m.gaps.slice(0, 2).map((s) => (
                    <Badge key={s.skill} tone="warning">
                      Gap · {SKILL_LABELS[s.skill]}
                    </Badge>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <Button size="sm" variant="primary" onClick={() => setOpenJob(m.job.id)}>
                    View match <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setInterviewJob(m.job.id)}>
                    <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" /> Mock interview
                  </Button>
                  <span className="ml-auto hidden font-mono text-[10.5px] text-ink-ghost sm:inline">
                    {m.job.stipend}
                  </span>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <DemoNote>
        All employers, roles, stipends and deadlines here are fictional samples. No listing is
        verified or currently hiring, no application is submitted, and Skill Match does not predict
        hiring outcomes.
      </DemoNote>

      {job && (
        <MatchModal
          match={job}
          onClose={() => setOpenJob(null)}
          onInterview={() => {
            setOpenJob(null);
            setInterviewJob(job.job.id);
          }}
        />
      )}
      {interview && (
        <MockInterviewModal
          job={interview.job}
          onClose={() => setInterviewJob(null)}
          onRecord={(attempt) => {
            dispatch({ type: "RECORD_INTERVIEW", attempt });
            notify({
              tone: "success",
              title: "Mock attempt saved",
              description: `Simulated score ${attempt.score}%. Feedback is generated from a fixed keyword rubric.`,
            });
          }}
        />
      )}
    </div>
  );
}

function MatchModal({ match, onClose, onInterview }: { match: JobMatch; onClose: () => void; onInterview: () => void }) {
  const { state } = useCareer();
  const levels = useMemo(() => computeSkillLevels(state), [state]);
  const j = match.job;
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={`${j.role}`}
      description={`${j.company} · ${j.type} · ${j.location} · ${j.duration} · ${j.stipend}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" onClick={onInterview}>
            <MessageSquareQuote className="h-3.5 w-3.5" /> Launch AI mock interview
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <ProgressRing value={match.score} size={78} stroke={5} label={`Skill match ${match.score}%`}>
            <div className="text-center">
              <div className="font-mono text-[16px] font-semibold">{match.score}%</div>
              <div className="text-[8px] uppercase tracking-wider text-ink-ghost">match</div>
            </div>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] leading-relaxed text-ink">{j.about}</p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-ghost">
              Simulated estimate from demonstrated skills in this workspace. Sample role — not a live vacancy.
            </p>
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-ink-faint">
            Requirements vs your evidence
          </h3>
          <div className="overflow-hidden rounded-xl border border-white/[0.07]">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-white/[0.03] text-[10px] uppercase tracking-wider text-ink-ghost">
                <tr>
                  <th className="px-3 py-2 font-medium">Skill</th>
                  <th className="px-3 py-2 font-medium">Required</th>
                  <th className="px-3 py-2 font-medium">Your level</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {j.required.map((r) => {
                  const lvl = levels[r.skill] ?? 0;
                  const met = lvl >= r.level;
                  return (
                    <tr key={r.skill}>
                      <td className="px-3 py-2 text-ink">{SKILL_LABELS[r.skill]}</td>
                      <td className="px-3 py-2 font-mono text-ink-muted">{levelLabel(r.level)}</td>
                      <td className="px-3 py-2 font-mono text-ink-muted">{levelLabel(lvl)}</td>
                      <td className="px-3 py-2">
                        {met ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Met
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-200">
                            <Clock className="h-3 w-3" aria-hidden="true" /> Growing
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.05] p-3.5">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
              Strengths to lead with
            </div>
            {match.strengths.length ? (
              <ul className="space-y-1.5 text-[12px] leading-relaxed text-ink-muted">
                {match.strengths.map((s) => (
                  <li key={s.skill} className="flex gap-1.5">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-300" aria-hidden="true" />
                    {SKILL_LABELS[s.skill]} — you demonstrate {levelLabel(s.level).toLowerCase()} ability.
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] text-ink-muted">No requirement fully met yet. Start with the gaps.</p>
            )}
          </div>
          <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.05] p-3.5">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-200">
              Gaps to close
            </div>
            {match.gaps.length ? (
              <ul className="space-y-1.5 text-[12px] leading-relaxed text-ink-muted">
                {match.gaps.map((s) => (
                  <li key={s.skill} className="flex gap-1.5">
                    <Target className="mt-0.5 h-3 w-3 shrink-0 text-amber-300" aria-hidden="true" />
                    {SKILL_LABELS[s.skill]} — {levelLabel(s.level)} now, {levelLabel(s.required).toLowerCase()} expected.
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] text-ink-muted">No gaps on the listed requirements — focus on interview evidence.</p>
            )}
            <div className="mt-2.5 flex flex-wrap gap-2">
              <Link to="/learn" className="text-[11.5px] font-medium text-indigo-200 hover:text-indigo-100">
                Close a gap in Learn →
              </Link>
              <Link to="/build" className="text-[11.5px] font-medium text-indigo-200 hover:text-indigo-100">
                Build proof →
              </Link>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="label-eyebrow mb-1.5">What this estimate is</div>
          <p className="text-[11.5px] leading-relaxed text-ink-faint">
            A weighted count of the skills you have demonstrated against the role's listed
            requirements, plus a small boost when the role matches your North Star. It does not
            consider interviews, referrals or your actual application.
          </p>
        </div>
      </div>
    </Modal>
  );
}

interface RubricResult {
  label: string;
  weight: number;
  hit: string[];
  missed: string[];
  ratio: number;
}

function scoreAnswer(job: Job, answer: string): { total: number; results: RubricResult[] } {
  const text = answer.toLowerCase();
  const results = job.rubric.map((r) => {
    const hit = r.keywords.filter((k) => text.includes(k));
    const missed = r.keywords.filter((k) => !text.includes(k));
    const ratio = Math.min(1, hit.length / 2);
    return { label: r.label, weight: r.weight, hit, missed, ratio };
  });
  const total = Math.round(results.reduce((s, r) => s + r.ratio * r.weight, 0));
  return { total, results };
}

function MockInterviewModal({
  job,
  onClose,
  onRecord,
}: {
  job: Job;
  onClose: () => void;
  onRecord: (a: InterviewAttempt) => void;
}) {
  const [answer, setAnswer] = useState("");
  const [phase, setPhase] = useState<"answer" | "feedback">("answer");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ total: number; results: RubricResult[] } | null>(null);
  const [recorded, setRecorded] = useState(false);

  const submit = () => {
    if (answer.trim().length < 40) {
      setError("Write at least a few sentences (40+ characters). Interviewers need something to react to.");
      return;
    }
    const r = scoreAnswer(job, answer);
    setResult(r);
    setPhase("feedback");
    setRecorded(false);
  };

  const save = () => {
    if (!result || recorded) return;
    onRecord({
      jobId: job.id,
      score: result.total,
      strengths: result.results.filter((r) => r.ratio >= 0.5).map((r) => r.label),
      improvements: result.results.filter((r) => r.ratio < 0.5).map((r) => r.label),
      at: Date.now(),
    });
    setRecorded(true);
  };

  const retry = () => {
    setPhase("answer");
    setAnswer("");
    setResult(null);
    setRecorded(false);
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={phase === "answer" ? "AI mock interview (simulated)" : "Simulated feedback"}
      description={`${job.company} · ${job.role}`}
      footer={
        phase === "answer" ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button variant="primary" onClick={submit}>
              <Send className="h-3.5 w-3.5" /> Submit answer
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button variant="secondary" onClick={retry}>
              <RotateCcw className="h-3.5 w-3.5" /> Try again
            </Button>
            <Button variant="primary" onClick={save} disabled={recorded}>
              {recorded ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Saved
                </>
              ) : (
                <>
                  <ClipboardCheck className="h-3.5 w-3.5" /> Save attempt
                </>
              )}
            </Button>
          </>
        )
      }
    >
      {phase === "answer" ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/[0.06] p-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-indigo-200">
              <Sparkles className="h-3 w-3" aria-hidden="true" /> Role-specific question
            </div>
            <p className="text-[13.5px] leading-relaxed text-ink">{job.question}</p>
          </div>
          <div>
            <label htmlFor="mi-answer" className="mb-1.5 block text-[12.5px] font-medium text-ink">
              Your answer
            </label>
            <textarea
              id="mi-answer"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setError("");
              }}
              rows={7}
              placeholder="Structure it: how you'd diagnose it, what you'd build first, the trade-off you're making, and how you'd know it worked."
              className="w-full resize-none rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2.5 text-[13px] leading-relaxed text-ink placeholder:text-ink-ghost focus:border-indigo-400/50 focus:outline-none"
            />
            <div className="mt-1 flex justify-between text-[10.5px] text-ink-ghost">
              <span>{answer.trim().length} characters</span>
              <span>Roughly 3–6 sentences is enough</span>
            </div>
          </div>
          {error && (
            <p role="alert" className="rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200">
              {error}
            </p>
          )}
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <div className="label-eyebrow mb-2">Scoring rubric (sample)</div>
            <div className="space-y-1.5">
              {job.rubric.map((r) => (
                <div key={r.label} className="flex items-center gap-3 text-[11.5px]">
                  <span className="w-40 text-ink-muted">{r.label}</span>
                  <ProgressBar value={r.weight * 2} className="flex-1" thin label={`${r.label} weight`} />
                  <span className="w-8 text-right font-mono text-ink-faint">{r.weight}%</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-ink-ghost">
              Feedback is simulated with keyword matching — it is not an AI evaluation and has no
              bearing on any real application.
            </p>
          </div>
        </div>
      ) : (
        result && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <ProgressRing value={result.total} size={96} stroke={6} label={`Simulated interview score ${result.total}%`}>
                <div className="text-center">
                  <div className="font-mono text-[20px] font-semibold">{result.total}%</div>
                  <div className="text-[8px] uppercase tracking-wider text-ink-ghost">sim. score</div>
                </div>
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-medium text-ink">
                  {result.total >= 75
                    ? "Strong, structured answer"
                    : result.total >= 50
                      ? "Good instincts — add specifics"
                      : "Start with the approach, then the fix"}
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
                  This is a deterministic score from {job.rubric.length} rubric areas. Mentioning at
                  least two relevant ideas in an area earns its full weight.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {result.results.map((r) => (
                <div key={r.label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="flex items-center gap-1.5 font-medium text-ink">
                      {r.ratio >= 0.5 ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                      ) : (
                        <Target className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      )}
                      {r.label}
                    </span>
                    <span className="font-mono text-[11px] text-ink-faint">
                      {Math.round(r.ratio * r.weight)} / {r.weight}
                    </span>
                  </div>
                  <div className="mt-1 text-[11.5px] leading-relaxed text-ink-faint">
                    {r.hit.length > 0 ? (
                      <>You covered: {r.hit.join(", ")}.</>
                    ) : (
                      <>No rubric ideas detected in this area.</>
                    )}{" "}
                    {r.missed.length > 0 && r.ratio < 1 && (
                      <span className="text-ink-ghost">Consider: {r.missed.slice(0, 3).join(", ")}.</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <div className="label-eyebrow mb-1">Suggested next step</div>
              <p className="text-[12px] leading-relaxed text-ink-muted">
                Re-answer in 60 seconds using the missing ideas above, then try a different role's
                question. Saving attempts keeps a local practice history.
              </p>
            </div>
          </div>
        )
      )}
    </Modal>
  );
}
