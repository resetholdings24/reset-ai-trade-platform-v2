import { useEffect, useMemo, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadUserState, saveUserState } from "@/lib/app-data/user-state";
import { Button } from "@/components/ui/button";
import {
  buildLearningPath,
  digitalFluency,
  GOALS,
  KNOWLEDGE_OPTIONS,
  LEARNING_STYLES,
  type GoalKey,
  type Knowledge,
} from "@/lib/trade/skills-path";

type Plan = { goal: GoalKey | null; knowledge: Knowledge | null; style: string | null };
const EMPTY_PLAN: Plan = { goal: null, knowledge: null, style: null };

function Card({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <p className="text-xs font-medium tracking-wide text-subtle uppercase">{label}</p>
      <div className="mt-2">{children}</div>
    </section>
  );
}

function Choice({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: readonly { key: string; label: string }[];
  value: string | null;
  onChange: (key: string) => void;
}) {
  return (
    <div className="space-y-1">
      {options.map((o) => (
        <label key={o.key} className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="radio"
            name={name}
            className="size-4"
            checked={value === o.key}
            onChange={() => onChange(o.key)}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

export function SkillsPage() {
  const { user, isPending } = useCurrentUserState();
  const userId = user?.id ?? null;
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [completed, setCompleted] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");

  useEffect(() => {
    if (!userId) {
      setLoaded(false);
      return;
    }
    let cancelled = false;
    Promise.all([
      loadUserState({ data: { key: "skillsPlan" } }),
      loadUserState({ data: { key: "completedCourses" } }),
    ])
      .then(([p, c]) => {
        if (cancelled) return;
        const parsedPlan = p.json ? (JSON.parse(p.json) as Partial<Plan> | null) : null;
        setPlan({ ...EMPTY_PLAN, ...(parsedPlan ?? {}) });
        const arr: unknown = c.json ? JSON.parse(c.json) : [];
        setCompleted(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : []);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadFailed(true);
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const path = useMemo(
    () =>
      plan.goal && plan.knowledge
        ? buildLearningPath({ goal: plan.goal, knowledge: plan.knowledge, completed })
        : [],
    [plan, completed],
  );
  const fluency = digitalFluency(completed);

  function persist(key: "skillsPlan" | "completedCourses", value: unknown) {
    if (loadFailed) return;
    saveUserState({ data: { key, json: JSON.stringify(value) } })
      .then(() => setStatus("saved"))
      .catch(() => setStatus("error"));
  }

  function updatePlan(next: Plan) {
    setPlan(next);
    persist("skillsPlan", next);
  }

  function toggle(id: string) {
    const next = completed.includes(id) ? completed.filter((x) => x !== id) : [...completed, id];
    setCompleted(next);
    persist("completedCourses", next);
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8 text-fg lg:py-12">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Skills</h1>
          <p className="text-sm text-muted">Your learning path, one small step at a time</p>
        </div>
        <a href="/" className="text-sm text-muted underline underline-offset-4 hover:text-fg">
          Home
        </a>
      </header>

      <div className="mt-8 space-y-4">
        {isPending ? <p className="text-sm text-muted">Checking sign-in…</p> : null}
        {!isPending && !user ? (
          <Card label="Sign in">
            <p className="text-sm text-muted">Sign in on the home page to plan and save your learning path.</p>
            <a href="/" className="mt-3 inline-block text-sm underline underline-offset-4">
              Go to the home page
            </a>
          </Card>
        ) : null}
        {user && !loaded ? <p className="text-sm text-muted">Loading…</p> : null}
        {user && loadFailed ? (
          <p role="alert" className="text-sm text-status-red">
            We couldn't load your saved progress, so saving is switched off to protect it. Please reload.
          </p>
        ) : null}

        {user && loaded ? (
          <>
            <Card label="Before you begin">
              <p className="text-sm leading-relaxed text-muted">
                SkillsHub courses are not live yet. For now you can plan your path and record the courses you have
                completed yourself. Your records are self-reported, and they do not change your business evaluation
                scores.
              </p>
            </Card>

            <Card label="1. What would you like to do?">
              <Choice
                name="goal"
                options={GOALS}
                value={plan.goal}
                onChange={(k) => updatePlan({ ...plan, goal: k as GoalKey })}
              />
            </Card>
            <Card label="2. How comfortable are you with digital tools?">
              <Choice
                name="knowledge"
                options={KNOWLEDGE_OPTIONS}
                value={plan.knowledge}
                onChange={(k) => updatePlan({ ...plan, knowledge: k as Knowledge })}
              />
            </Card>
            <Card label="3. How do you like to learn?">
              <Choice
                name="style"
                options={LEARNING_STYLES}
                value={plan.style}
                onChange={(k) => updatePlan({ ...plan, style: k })}
              />
              <p className="mt-2 text-xs text-subtle">We keep this for when courses go live.</p>
            </Card>

            {path.length > 0 ? (
              <Card label="Your next steps">
                <ol className="space-y-4">
                  {path.map((s, i) => (
                    <li key={s.course.id} className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">
                          {i + 1}. {s.course.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{s.reason}</p>
                      </div>
                      <Button type="button" variant="secondary" size="sm" onClick={() => toggle(s.course.id)}>
                        I have done this
                      </Button>
                    </li>
                  ))}
                </ol>
              </Card>
            ) : plan.goal && plan.knowledge ? (
              <Card label="Your next steps">
                <p className="text-sm text-muted">You have completed everything on this path. Well done.</p>
              </Card>
            ) : (
              <p className="text-sm text-muted">Answer the first two questions to see your path.</p>
            )}

            <Card label="Digital fluency">
              <p className="font-display text-2xl font-medium tabular-nums">
                Level {fluency.level} <span className="text-base text-muted">of 4 · {fluency.label}</span>
              </p>
              <p className="mt-2 text-sm text-muted">
                {fluency.count} of {fluency.total} digital foundation courses completed (self-reported).
              </p>
              {fluency.nextCourse ? (
                <p className="mt-2 text-xs text-muted">Next for your digital foundation: {fluency.nextCourse.title}</p>
              ) : null}
            </Card>

            {status === "error" ? (
              <p role="alert" className="text-sm text-status-red">
                Could not save your latest change. Please try again.
              </p>
            ) : null}
          </>
        ) : null}
      </div>
    </main>
  );
}