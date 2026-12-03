import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useCareer, reducer } from "../store/CareerStore";
import { LEARNING_MODULES } from "../data/catalog";
import { lessonById } from "../data/lessons";
import { computeScore, directionById, SKILL_LABELS } from "../lib/scoring";
import { Badge, Button, Card, Modal, ProgressBar, ProgressRing, Tabs } from "../components/ui";
import { DemoNote, PageIntro } from "../components/bits";
import type { LearningModule } from "../types";

type Filter = "recommended" | "in-progress" | "completed" | "all";

export default function Learn() {
  const { state, dispatch, score, notify } = useCareer();
  const [filter, setFilter] = useState<Filter>("recommended");
  const [quizModule, setQuizModule] = useState<LearningModule | null>(null);
  const direction = directionById(state.targetRoleId);

  const ordered = useMemo(() => {
    const focus = direction.focuses as string[];
    return [...LEARNING_MODULES].sort((a, b) => {
      const af = a.focus.filter((f) => focus.includes(f)).length;
      const bf = b.focus.filter((f) => focus.includes(f)).length;
      return bf - af;
    });
  }, [direction]);

  const completeCount = LEARNING_MODULES.filter((m) => state.learning[m.id]?.status === "complete").length;
  const inProgress = LEARNING_MODULES.filter((m) => state.learning[m.id]?.status === "in-progress");
  const minutesLeft = LEARNING_MODULES.filter((m) => state.learning[m.id]?.status !== "complete").reduce(
    (s, m) => s + m.minutes,
    0,
  );

  const list = ordered.filter((m) => {
    const st = state.learning[m.id]?.status ?? "not-started";
    if (filter === "all") return true;
    if (filter === "in-progress") return st === "in-progress";
    if (filter === "completed") return st === "complete";
    return st !== "complete";
  });

  const start = (m: LearningModule) => {
    dispatch({ type: "START_LEARNING", id: m.id });
    notify({ tone: "info", title: `Started: ${m.title}`, description: `Estimated ${m.minutes} minutes. Your progress is saved in this browser.` });
  };

  const advance = (m: LearningModule) => {
    dispatch({ type: "ADVANCE_LEARNING", id: m.id });
  };

  const complete = (m: LearningModule, viaQuiz = false) => {
    const action = { type: "COMPLETE_LEARNING" as const, id: m.id };
    const nextState = reducer(state, action);
    const delta = computeScore(nextState).total - score.total;
    dispatch(action);
    notify({
      tone: "success",
      title: `Completed: ${m.title}`,
      description: `Readiness ${score.total}% → ${computeScore(nextState).total}% (${delta >= 0 ? "+" : ""}${delta}). Skills updated: ${m.skills.map((s) => SKILL_LABELS[s]).join(", ")}.`,
    });
    if (viaQuiz) setQuizModule(null);
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="03 · Learn & Upskill — adaptive micro-curriculum"
        title={
          <>
            Short modules that close <span className="text-gradient">real skill gaps</span>.
          </>
        }
        description={`Ordered for your North Star (${direction.shortTitle}) and the milestones you have open. Each module states the outcome it unlocks — not just a topic.`}
        aside={
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
            <ProgressRing value={(completeCount / LEARNING_MODULES.length) * 100} size={44} stroke={4} tone="cyan" label="Learning progress">
              <span className="font-mono text-[11px] font-semibold">{completeCount}</span>
            </ProgressRing>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-ink-ghost">Curriculum</div>
              <div className="font-mono text-[12.5px] text-ink">
                {completeCount}/{LEARNING_MODULES.length} complete · ~{Math.round(minutesLeft / 60)}h left
              </div>
            </div>
          </div>
        }
      />

      {inProgress.length > 0 && (
        <Card className="border-cyan-400/20 bg-cyan-500/[0.035] p-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-500/10 text-cyan-200">
              <Play className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-[220px] flex-1">
              <div className="label-eyebrow text-cyan-200/80">Continue where you left off</div>
              <div className="text-[13px] font-medium text-ink">{inProgress[0].title}</div>
            </div>
            <div className="w-32">
              <ProgressBar value={state.learning[inProgress[0].id]?.progress ?? 0} tone="cyan" label="Current module progress" />
            </div>
            <Button size="sm" variant="secondary" onClick={() => advance(inProgress[0])}>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /> Advance
            </Button>
            <Button size="sm" variant="primary" onClick={() => complete(inProgress[0])}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> Mark complete
            </Button>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<Filter>
          label="Filter learning modules"
          value={filter}
          onChange={setFilter}
          tabs={[
            { id: "recommended", label: "Recommended" },
            { id: "in-progress", label: `In progress (${inProgress.length})` },
            { id: "completed", label: "Completed" },
            { id: "all", label: "All" },
          ]}
        />
        <Badge tone="muted">
          <BrainCircuit className="h-3 w-3" aria-hidden="true" /> {direction.shortTitle} focus
        </Badge>
      </div>

      {list.length === 0 ? (
        <Card className="p-10 text-center">
          <GraduationCap className="mx-auto h-6 w-6 text-ink-faint" />
          <p className="mt-3 text-sm text-ink-muted">
            Nothing in this filter. Try “All” — or start a new module from “Recommended”.
          </p>
        </Card>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((m) => {
            const st = state.learning[m.id] ?? { status: "not-started", progress: 0, quizPassed: false };
            const lesson = lessonById(m.quizId);
            const relatedMilestone = state.milestones[m.milestoneIds[0]];
            return (
              <li key={m.id}>
                <Card hover className="flex h-full flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone={st.status === "complete" ? "success" : st.status === "in-progress" ? "cyan" : "muted"}>
                      {st.status === "complete" ? (
                        <>
                          <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" /> Complete
                        </>
                      ) : st.status === "in-progress" ? (
                        "In progress"
                      ) : (
                        m.level
                      )}
                    </Badge>
                    <span className="flex items-center gap-1 font-mono text-[11px] text-ink-faint">
                      <Clock className="h-3 w-3" aria-hidden="true" /> {m.minutes} min
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-[14.5px] font-semibold leading-snug text-ink">
                    {m.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-ink-ghost">{m.topic}</p>
                  <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">{m.outcome}</p>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {m.skills.slice(0, 3).map((s) => (
                      <Badge key={s} tone="muted">
                        {SKILL_LABELS[s]}
                      </Badge>
                    ))}
                  </div>

                  {relatedMilestone !== undefined && (
                    <div className="mt-2 text-[10.5px] text-ink-ghost">
                      Supports milestone: {m.milestoneIds.length} item{m.milestoneIds.length > 1 ? "s" : ""}
                    </div>
                  )}

                  {st.status === "in-progress" && (
                    <div className="mt-3">
                      <div className="mb-1 flex justify-between font-mono text-[10px] text-ink-faint">
                        <span>Progress</span>
                        <span>{st.progress}%</span>
                      </div>
                      <ProgressBar value={st.progress} tone="cyan" thin label={`${m.title} progress`} />
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                    {st.status === "not-started" && (
                      <Button size="sm" variant="secondary" onClick={() => start(m)}>
                        <Play className="h-3 w-3" aria-hidden="true" /> Start
                      </Button>
                    )}
                    {st.status === "in-progress" && (
                      <>
                        <Button size="sm" variant="ghost" onClick={() => advance(m)}>
                          +25%
                        </Button>
                        <Button size="sm" variant="primary" onClick={() => complete(m)}>
                          <Check className="h-3 w-3" aria-hidden="true" /> Complete
                        </Button>
                      </>
                    )}
                    {st.status === "complete" && (
                      <Badge tone="success">
                        <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" /> Skills updated
                      </Badge>
                    )}
                    {lesson && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="ml-auto"
                        onClick={() => setQuizModule(m)}
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {st.status === "complete" ? "Review" : "AI explainer"}
                      </Button>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <DemoNote>
        Micro-modules are illustrative demo content written for this prototype. There is no
        connection to a course provider, no certificates are issued, and progress is stored only in
        this browser. The AI explainer uses prewritten lessons and deterministic quiz logic.
      </DemoNote>

      {quizModule && (
        <QuizModal
          module={quizModule}
          onClose={() => setQuizModule(null)}
          onPass={() => complete(quizModule, true)}
          alreadyComplete={state.learning[quizModule.id]?.status === "complete"}
        />
      )}
    </div>
  );
}

function QuizModal({
  module,
  onClose,
  onPass,
  alreadyComplete,
}: {
  module: LearningModule;
  onClose: () => void;
  onPass: () => void;
  alreadyComplete: boolean;
}) {
  const lesson = lessonById(module.quizId)!;
  const [phase, setPhase] = useState<"explain" | "quiz" | "result">("explain");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const question = lesson.questions[index];
  const correctCount = answers.filter((a, i) => a === lesson.questions[i].correct).length;
  const needed = Math.ceil((lesson.questions.length * 2) / 3);
  const passed = correctCount >= needed;

  const submitAnswer = () => {
    if (selected === null) return;
    setAnswers((a) => [...a, selected]);
  };

  const next = () => {
    if (index + 1 < lesson.questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      setPhase("result");
    }
  };

  const retry = () => {
    setPhase("quiz");
    setIndex(0);
    setSelected(null);
    setAnswers([]);
  };

  const answered = answers.length > index;
  const isCorrect = answered && answers[index] === question.correct;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={phase === "explain" ? lesson.title : phase === "quiz" ? `Quiz · question ${index + 1} of ${lesson.questions.length}` : "Quiz results"}
      description={
        phase === "explain"
          ? `${lesson.minutes} min read · illustrative demo explanation, not a live AI answer`
          : phase === "quiz"
            ? "Pick the best answer, then check it. Feedback appears immediately."
            : "Deterministic scoring from the sample quiz."
      }
      footer={
        phase === "explain" ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button variant="primary" onClick={() => setPhase("quiz")}>
              Take the {lesson.questions.length}-question quiz <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </>
        ) : phase === "quiz" ? (
          answered ? (
            <Button variant="primary" onClick={next}>
              {index + 1 < lesson.questions.length ? "Next question" : "See results"} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button variant="primary" onClick={submitAnswer} disabled={selected === null}>
              Check answer
            </Button>
          )
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button variant="secondary" onClick={retry}>
              <RotateCcw className="h-3.5 w-3.5" /> Retry quiz
            </Button>
            {passed && !alreadyComplete && (
              <Button variant="primary" onClick={onPass}>
                <Check className="h-3.5 w-3.5" /> Mark module complete
              </Button>
            )}
          </>
        )
      }
    >
      {phase === "explain" && (
        <div className="space-y-4">
          <p className="text-[13.5px] leading-relaxed text-ink">{lesson.summary}</p>
          <ol className="space-y-2">
            {lesson.points.map((p, i) => (
              <li key={i} className="flex gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-indigo-400/25 bg-indigo-500/10 font-mono text-[10px] text-indigo-200">
                  {i + 1}
                </span>
                <span className="text-[12.5px] leading-relaxed text-ink-muted">{p}</span>
              </li>
            ))}
          </ol>
          {lesson.diagram && (
            <div className="rounded-xl border border-white/[0.07] bg-[#0a0a0f] p-4">
              <div className="label-eyebrow mb-2">Flow</div>
              {lesson.diagram.map((line) => (
                <div key={line} className="font-mono text-[11px] leading-relaxed text-cyan-200/90">
                  {line}
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] text-ink-faint">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Prewritten sample lesson. In a full product this is where a live AI explanation would appear.
          </div>
        </div>
      )}

      {phase === "quiz" && (
        <div>
          <h3 className="text-[15px] font-medium leading-relaxed text-ink">{question.prompt}</h3>
          <div className="mt-4 space-y-2" role="radiogroup" aria-label={question.prompt}>
            {question.options.map((opt, i) => {
              const chosen = selected === i;
              const showState = answered && (i === question.correct || chosen);
              const good = answered && i === question.correct;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={chosen}
                  disabled={answered}
                  onClick={() => setSelected(i)}
                  className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[13px] transition-all ${
                    good
                      ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                      : showState
                        ? "border-rose-400/40 bg-rose-500/10 text-rose-100"
                        : chosen
                          ? "border-indigo-400/50 bg-indigo-500/10 text-ink"
                          : "border-white/[0.08] bg-white/[0.02] text-ink-muted hover:border-white/[0.16] hover:text-ink"
                  }`}
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current/30 font-mono text-[10px]">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {good && <Check className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />}
                  {answered && chosen && !good && <X className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          {answered && (
            <div
              role="status"
              className={`mt-3 rounded-xl border px-3.5 py-3 text-[12.5px] leading-relaxed ${
                isCorrect
                  ? "border-emerald-400/25 bg-emerald-500/[0.06] text-emerald-100"
                  : "border-amber-400/25 bg-amber-500/[0.06] text-amber-100"
              }`}
            >
              <div className="mb-1 font-medium">{isCorrect ? "Correct" : "Not quite"}</div>
              {question.explanation}
            </div>
          )}
        </div>
      )}

      {phase === "result" && (
        <div className="text-center">
          <div className="mx-auto flex w-fit">
            <ProgressRing value={(correctCount / lesson.questions.length) * 100} size={104} stroke={7} tone={passed ? "indigo" : "cyan"} label="Quiz score">
              <div>
                <div className="font-mono text-xl font-semibold">{correctCount}/{lesson.questions.length}</div>
                <div className="text-[9px] uppercase tracking-wider text-ink-ghost">correct</div>
              </div>
            </ProgressRing>
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold">
            {passed ? "Nice — you can explain this clearly" : "Worth another pass"}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-[12.5px] leading-relaxed text-ink-muted">
            {passed
              ? alreadyComplete
                ? "This module is already complete, so your score won't change. Use Retry if you want to practise again."
                : "You cleared the 67% bar. Marking the module complete will update your skills and readiness score."
              : `You need at least ${needed} of ${lesson.questions.length} correct to complete the module. Review the explanation and try again — the questions stay the same.`}
          </p>
          <div className="mt-4 space-y-1.5 text-left">
            {lesson.questions.map((q, i) => (
              <div key={q.id} className="flex items-center gap-2 rounded-lg border border-white/[0.06] px-3 py-2 text-[12px]">
                {answers[i] === q.correct ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                ) : (
                  <X className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                )}
                <span className="text-ink-muted">{q.prompt}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10.5px] text-ink-ghost">
            Quiz feedback is simulated and generated from this lesson's fixed answer key.
          </p>
        </div>
      )}
    </Modal>
  );
}
