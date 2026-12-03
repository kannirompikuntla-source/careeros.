import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Check,
  Clipboard,
  Download,
  FileText,
  Info,
  LayoutGrid,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Share2,
  ShieldAlert,
  Sparkles,
  Target,
} from "lucide-react";
import { useCareer } from "../store/CareerStore";
import { directionById, scoreBand } from "../lib/scoring";
import { Badge, Button, Card, Modal, ProgressBar, Tabs } from "../components/ui";
import { DemoNote, PageIntro } from "../components/bits";

export default function Identity() {
  const { state, dispatch, notify, score } = useCareer();
  const tab = state.identityTab;
  const [editing, setEditing] = useState(false);
  const direction = directionById(state.targetRoleId);
  const shipped = state.projects.filter((p) => p.status === "shipped");
  const badges = Array.from(new Set(shipped.flatMap((p) => p.badges)));
  const band = scoreBand(score.total);

  const resumeText = useMemo(() => {
    const p = state.profile;
    return [
      p.name.toUpperCase(),
      p.headline,
      `${p.location} · ${p.email} · ${p.phone}`,
      "",
      "SUMMARY",
      p.summary,
      "",
      "SKILLS",
      p.skills.join(" · "),
      "",
      "EDUCATION",
      `${p.education} — ${p.university}`,
      p.graduation,
      "",
      "EXPERIENCE",
      ...p.experience.map((e) => `${e.role}, ${e.org} (${e.period})\n${e.detail}`),
      "",
      "PROJECTS",
      ...shipped.map((pr) => `${pr.title}\n${pr.summary}\nImpact: ${pr.impact}`),
      "",
      "TARGET ROLE",
      `${direction.title} · Career readiness (sample score): ${score.total}%`,
      "",
      "Links (example): " + p.links.map((l) => `${l.label} — ${l.value}`).join("; "),
    ].join("\n");
  }, [state.profile, shipped, direction, score.total]);

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify({ tone: "success", title: `${label} copied`, description: "Copied as plain text to your clipboard." });
    } catch {
      notify({
        tone: "warning",
        title: "Clipboard unavailable",
        description: "Your browser blocked clipboard access. Use the download option instead.",
      });
    }
  };

  const download = () => {
    const blob = new Blob([resumeText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aarav-sharma-resume.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify({
      tone: "success",
      title: "Text resume downloaded",
      description: "Saved as aarav-sharma-resume.md. It is a plain-text copy — no PDF export in this prototype.",
    });
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="06 · Professional Identity — resume & portfolio"
        title={
          <>
            One profile, <span className="text-gradient">kept in sync</span>.
          </>
        }
        description="Your resume and portfolio card are generated from the same sample profile, milestones and projects — so the story stays consistent across every document you send."
        aside={
          <Tabs<"resume" | "portfolio">
            label="Preview section"
            value={tab}
            onChange={(t) => dispatch({ type: "SET_IDENTITY_TAB", tab: t })}
            tabs={[
              { id: "resume", label: "Resume", icon: <FileText className="h-3.5 w-3.5" /> },
              { id: "portfolio", label: "Portfolio card", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
            ]}
          />
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        {tab === "resume" ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0f0f14] p-3 shadow-2xl sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="label-eyebrow">Preview · one page (text)</span>
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit summary
                </Button>
                <Button size="sm" variant="ghost" onClick={() => copy(resumeText, "Resume text")}>
                  <Clipboard className="h-3.5 w-3.5" aria-hidden="true" /> Copy
                </Button>
                <Button size="sm" variant="ghost" onClick={download}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download .md
                </Button>
              </div>
            </div>

            <article className="mx-auto max-w-[720px] rounded-lg bg-[#f7f6f3] px-6 py-7 text-[#1c1c22] shadow-inner sm:px-9 sm:py-9">
              <header className="border-b border-black/10 pb-4">
                <h2 className="font-display text-[26px] font-extrabold tracking-tight text-[#111116]">
                  {state.profile.name}
                </h2>
                <p className="mt-0.5 text-[13px] text-[#4a4a55]">{state.profile.headline}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#5a5a66]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {state.profile.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3 w-3" /> {state.profile.email}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {state.profile.phone}
                  </span>
                </div>
              </header>

              <ResumeSection title="Summary">
                <p className="text-[12px] leading-relaxed text-[#2e2e38]">{state.profile.summary}</p>
              </ResumeSection>

              <ResumeSection title="Skills">
                <div className="flex flex-wrap gap-1.5">
                  {state.profile.skills.map((s) => (
                    <span key={s} className="rounded border border-black/10 bg-white px-2 py-0.5 text-[10.5px] text-[#2e2e38]">
                      {s}
                    </span>
                  ))}
                </div>
              </ResumeSection>

              <ResumeSection title="Education">
                <div className="text-[12px] font-semibold text-[#1c1c22]">{state.profile.education}</div>
                <div className="text-[11.5px] text-[#4a4a55]">{state.profile.university}</div>
                <div className="text-[11px] text-[#6a6a75]">{state.profile.graduation}</div>
              </ResumeSection>

              <ResumeSection title="Experience">
                <div className="space-y-3">
                  {state.profile.experience.map((e) => (
                    <div key={e.role}>
                      <div className="flex flex-wrap justify-between gap-1 text-[12px]">
                        <span className="font-semibold text-[#1c1c22]">{e.role}</span>
                        <span className="text-[10.5px] text-[#6a6a75]">{e.period}</span>
                      </div>
                      <div className="text-[11.5px] text-[#4a4a55]">{e.org}</div>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#3a3a45]">{e.detail}</p>
                    </div>
                  ))}
                </div>
              </ResumeSection>

              <ResumeSection title="Projects">
                <div className="space-y-3">
                  {shipped.map((p) => (
                    <div key={p.id}>
                      <div className="text-[12px] font-semibold text-[#1c1c22]">{p.title}</div>
                      <p className="text-[11.5px] leading-relaxed text-[#3a3a45]">{p.summary}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#55555f]">
                        <span className="font-medium">Impact:</span> {p.impact}
                      </p>
                    </div>
                  ))}
                  {shipped.length === 0 && (
                    <p className="text-[11.5px] text-[#6a6a75]">No shipped projects yet — add one in Build &amp; Showcase.</p>
                  )}
                </div>
              </ResumeSection>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3 text-[10px] text-[#7a7a85]">
                <span>Links are sample values for this prototype.</span>
                <span className="font-mono">Career readiness (sample): {score.total}%</span>
              </div>
            </article>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-[#12122a] via-[#0d1020] to-[#0a1a22] p-6 shadow-glow">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="relative">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-indigo-400/40 bg-gradient-to-br from-indigo-500/50 to-cyan-500/20 font-display text-[16px] font-bold text-white">
                      AS
                    </span>
                    <div>
                      <div className="font-display text-[19px] font-bold text-ink">{state.profile.name}</div>
                      <div className="text-[11.5px] text-indigo-200/80">{state.profile.headline}</div>
                    </div>
                  </div>
                  <Badge tone="solid">
                    <Target className="h-2.5 w-2.5" aria-hidden="true" /> {direction.shortTitle}
                  </Badge>
                </div>

                <div className="mt-5 flex items-center gap-4 rounded-xl border border-white/[0.08] bg-black/25 px-4 py-3 backdrop-blur">
                  <div>
                    <div className="font-mono text-[26px] font-semibold text-ink">{score.total}%</div>
                    <div className="text-[9.5px] uppercase tracking-wider text-ink-ghost">readiness</div>
                  </div>
                  <div className="h-8 w-px bg-white/[0.1]" />
                  <div className="flex-1">
                    <div className="text-[11.5px] text-ink-muted">{band.label}</div>
                    <ProgressBar value={score.total} className="mt-1.5" label="Portfolio readiness" />
                  </div>
                </div>

                <div className="mt-4">
                  <div className="label-eyebrow mb-1.5">Core skills</div>
                  <div className="flex flex-wrap gap-1">
                    {state.profile.skills.slice(0, 6).map((s) => (
                      <span key={s} className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 text-[10.5px] text-ink">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="label-eyebrow mb-1.5">Featured proof</div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {shipped.slice(0, 2).map((p) => (
                      <div key={p.id} className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2">
                        <div className="truncate text-[11.5px] font-medium text-ink">{p.title}</div>
                        <div className="truncate text-[10px] text-ink-faint">{p.skills.slice(0, 3).join(" · ")}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1">
                  {badges.slice(0, 5).map((b) => (
                    <Badge key={b} tone="violet">
                      <Award className="h-2.5 w-2.5" aria-hidden="true" /> {b}
                    </Badge>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3 text-[10px] text-ink-ghost">
                  <span>careeros.app/aarav-demo (sample link)</span>
                  <span className="font-mono">DEMO</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  copy(
                    `${state.profile.name} — ${direction.title}\n${state.profile.headline}\nReadiness (sample): ${score.total}%\nSkills: ${state.profile.skills.join(", ")}\nProof: ${shipped.map((p) => p.title).join("; ")}`,
                    "Portfolio summary",
                  )
                }
              >
                <Clipboard className="h-4 w-4" aria-hidden="true" /> Copy card text
              </Button>
              <Button
                variant="ghost"
                onClick={() =>
                  notify({
                    tone: "info",
                    title: "Share link is a simulation",
                    description: "This prototype has no hosting for public portfolio pages, so no link was created.",
                  })
                }
              >
                <Share2 className="h-4 w-4" aria-hidden="true" /> Share link (simulated)
              </Button>
            </div>
          </div>
        )}

        <aside className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <h2 className="font-display text-[15px] font-semibold">What feeds this preview</h2>
            </div>
            <ul className="mt-3 space-y-2 text-[12px]">
              {[
                [`${state.profile.skills.length} skills`, "from your profile and completed learning"],
                [`${shipped.length} shipped projects`, "from your Proof-of-Work Vault"],
                [`${badges.length} badges`, "earned by shipping work"],
                [`${score.total}% readiness`, "weighted across all four pillars"],
              ].map(([a, b]) => (
                <li key={a} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                  <span>
                    <span className="font-medium text-ink">{a}</span>{" "}
                    <span className="text-ink-faint">{b}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <Link to="/build" className="text-[11.5px] font-medium text-indigo-200 hover:text-indigo-100">
                Ship a project →
              </Link>
              <Link to="/jobs" className="text-[11.5px] font-medium text-indigo-200 hover:text-indigo-100">
                Match roles →
              </Link>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <h2 className="font-display text-[15px] font-semibold">ATS compatibility is an aim</h2>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
              This preview uses clear headings, plain section names and no tables or text boxes —
              choices that tend to parse well. That is not a guarantee. We cannot claim this resume is
              “ATS-approved”, and no resume service account is connected.
            </p>
            <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-faint">
              <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
              The download is a plain-text Markdown file, not a formatted PDF or Word document.
            </p>
          </Card>

          <Card className="p-5">
            <div className="label-eyebrow mb-2">Profile focus</div>
            <p className="text-[12px] leading-relaxed text-ink-muted">
              {state.profileFocus === "fintech"
                ? "Tailored for fintech: your summary leads with auditability, citations and correctness."
                : "General purpose. The Career Agent can tailor this for a specific industry in one step."}
            </p>
            <div className="mt-3">
              <Button
                size="sm"
                variant="secondary"
                disabled={state.profileFocus === "fintech"}
                onClick={() => {
                  dispatch({ type: "AGENT_ACTION", kind: "tailor-fintech" });
                  notify({
                    tone: "success",
                    title: "Profile tailored for fintech",
                    description: "Headline and summary updated; fintech-tagged roles get a small match bump.",
                  });
                }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {state.profileFocus === "fintech" ? "Fintech-tailored" : "Tailor for fintech"}
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      <DemoNote>
        This is a fictional sample resume. Contact details are placeholders, links are example
        labels, and the readiness figure is a prototype score — not an employer's assessment.
      </DemoNote>

      {editing && <EditProfileModal onClose={() => setEditing(false)} />}
    </div>
  );
}

function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h3 className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#4f46e5]">{title}</h3>
      {children}
    </section>
  );
}

function EditProfileModal({ onClose }: { onClose: () => void }) {
  const { state, dispatch, notify } = useCareer();
  const [summary, setSummary] = useState(state.profile.summary);
  const [skills, setSkills] = useState(state.profile.skills.join(", "));
  const [error, setError] = useState("");
  const dirty = summary !== state.profile.summary || skills !== state.profile.skills.join(", ");

  const attemptClose = () => {
    if (dirty && !window.confirm("Discard your unsaved changes to the summary and skills?")) return;
    onClose();
  };

  const save = () => {
    const trimmed = summary.trim();
    if (trimmed.length < 40) {
      setError("Keep the summary at least 40 characters — it should say what you build and what you want next.");
      return;
    }
    const list = skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (list.length < 3) {
      setError("List at least three skills, separated by commas.");
      return;
    }
    dispatch({ type: "UPDATE_PROFILE", patch: { summary: trimmed, skills: list } });
    notify({
      tone: "success",
      title: "Resume updated",
      description: "The preview and portfolio card now use your new summary and skills.",
    });
    onClose();
  };

  return (
    <Modal
      open
      onClose={attemptClose}
      title="Edit resume details"
      description="Changes appear in both the resume preview and portfolio card. Identity checks feed 10% of your readiness score."
      footer={
        <>
          <Button variant="ghost" onClick={attemptClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save}>
            <Check className="h-3.5 w-3.5" /> Save changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="edit-summary" className="mb-1.5 block text-[12.5px] font-medium text-ink">
            Professional summary
          </label>
          <textarea
            id="edit-summary"
            value={summary}
            onChange={(e) => {
              setSummary(e.target.value);
              setError("");
            }}
            rows={5}
            className="w-full resize-none rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2.5 text-[13px] leading-relaxed text-ink focus:border-indigo-400/50 focus:outline-none"
          />
          <div className="mt-1 text-[10.5px] text-ink-ghost">{summary.trim().length} characters</div>
        </div>
        <div>
          <label htmlFor="edit-skills" className="mb-1.5 block text-[12.5px] font-medium text-ink">
            Skills (comma separated)
          </label>
          <input
            id="edit-skills"
            value={skills}
            onChange={(e) => {
              setSkills(e.target.value);
              setError("");
            }}
            className="w-full rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2.5 text-[13px] text-ink focus:border-indigo-400/50 focus:outline-none"
          />
        </div>
        {error && (
          <p role="alert" className="rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200">
            {error}
          </p>
        )}
        <p className="text-[11px] text-ink-faint">
          Tip: lead with evidence (“built”, “shipped”, “cut”) rather than adjectives.
        </p>
      </div>
    </Modal>
  );
}
