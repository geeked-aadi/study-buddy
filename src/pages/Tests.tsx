import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNotesStore } from "@/store/notesStore";
import * as notesApi from "@/lib/api/notes";
import * as quizApi from "@/lib/api/quiz";
import { QuizQuestion, QuizAnswer, QuizResult, ProgressData } from "@/types";
import { GraduationCap, Timer, CheckCircle2, XCircle, RotateCcw, Loader2, Trophy, Flame, Target, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from "recharts";
import { cn } from "@/lib/utils";

type Screen = "setup" | "quiz" | "results" | "progress";

export default function Tests() {
  const { notes, setNotes } = useNotesStore();
  const [loading, setLoading] = useState(true);
  const [screen, setScreen] = useState<Screen>("setup");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "hard">("beginner");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [generating, setGenerating] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const load = async () => {
      const [n, p] = await Promise.all([notesApi.fetchNotes(), quizApi.getProgress()]);
      setNotes(n);
      setProgress(p);
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    if (screen === "quiz" && timeLeft > 0) {
      timerRef.current = setInterval(() => setTimeLeft((t) => { if (t <= 1) { handleSubmit(); return 0; } return t - 1; }), 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [screen, timeLeft > 0]);

  const startQuiz = async () => {
    setGenerating(true);
    const noteIds = notes.map((n) => n.id);
    const qs = await quizApi.generateFromNotes(noteIds, difficulty);
    setQuestions(qs);
    setAnswers([]);
    setCurrentQ(0);
    setTimeLeft(qs.length * 60);
    setScreen("quiz");
    setGenerating(false);
  };

  const selectAnswer = (optionId: string) => {
    setAnswers((prev) => {
      const filtered = prev.filter((a) => a.questionId !== questions[currentQ].id);
      return [...filtered, { questionId: questions[currentQ].id, selectedOptionId: optionId }];
    });
  };

  const handleSubmit = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const res = await quizApi.submitQuiz(questions, answers);
    setResult(res);
    setScreen("results");
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64" /></div>;

  // SETUP SCREEN
  if (screen === "setup" || screen === "progress") {
    const pieData = progress ? [
      { name: "Correct", value: progress.accuracy },
      { name: "Incorrect", value: 100 - progress.accuracy },
    ] : [];
    const COLORS = ["hsl(var(--primary))", "hsl(var(--muted))"];

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><GraduationCap className="h-6 w-6 text-primary" />Tests & Progress</h1>
          <p className="text-muted-foreground">Take quizzes and track your learning</p>
        </div>

        {/* Quiz Setup */}
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-lg">Start a Quiz</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-4 items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium">Difficulty</label>
                <Select value={difficulty} onValueChange={(v: any) => setDifficulty(v)}>
                  <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={startQuiz} disabled={generating} className="h-10">
                {generating ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <GraduationCap className="h-4 w-4 mr-1" />}
                Generate Quiz
              </Button>
              <Button variant="outline" onClick={startQuiz} disabled={generating} className="h-10">
                <RotateCcw className="h-4 w-4 mr-1" />Regenerate from Notes
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Questions are generated from your {notes.length} saved notes</p>
          </CardContent>
        </Card>

        {/* Progress Dashboard */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Accuracy", value: `${progress?.accuracy}%`, icon: Target, color: "text-primary" },
            { title: "Quizzes Taken", value: progress?.totalQuizzes, icon: GraduationCap, color: "text-accent" },
            { title: "Day Streak", value: progress?.streak, icon: Flame, color: "text-accent" },
            { title: "Rank", value: "#2", icon: Trophy, color: "text-primary" },
          ].map((s) => (
            <Card key={s.title} className="border-0 shadow-sm">
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ${s.color}`}><s.icon className="h-5 w-5" /></div>
                <div><p className="text-xs text-muted-foreground">{s.title}</p><p className="text-xl font-bold">{s.value}</p></div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Weekly Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-lg">Weekly Scores</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={progress?.weeklyScores}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip />
                  <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Accuracy Pie + Leaderboard */}
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Users className="h-5 w-5" />Leaderboard</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {progress?.leaderboard.map((l) => (
                <div key={l.rank} className={cn("flex items-center gap-3 rounded-lg px-3 py-2", l.name === "Aarav Sharma" && "bg-primary/10")}>
                  <span className={cn("flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold", l.rank <= 3 ? "bg-accent text-accent-foreground" : "bg-muted")}>{l.rank}</span>
                  <span className="flex-1 text-sm font-medium">{l.name}</span>
                  <span className="text-sm font-semibold">{l.score}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // QUIZ SCREEN
  if (screen === "quiz") {
    const q = questions[currentQ];
    const selected = answers.find((a) => a.questionId === q.id)?.selectedOptionId;

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-sm">{difficulty}</Badge>
          <div className="flex items-center gap-2 text-sm font-medium">
            <Timer className="h-4 w-4 text-primary" />
            <span className={cn(timeLeft < 60 && "text-destructive")}>{formatTime(timeLeft)}</span>
          </div>
        </div>

        <Progress value={((currentQ + 1) / questions.length) * 100} className="h-2" />
        <p className="text-xs text-muted-foreground text-center">Question {currentQ + 1} of {questions.length}</p>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6 space-y-6">
            <h2 className="text-lg font-semibold">{q.text}</h2>
            <div className="space-y-3">
              {q.options.map((opt) => (
                <button key={opt.id} onClick={() => selectAnswer(opt.id)}
                  className={cn("w-full text-left rounded-xl border-2 p-4 text-sm transition-all", selected === opt.id ? "border-primary bg-primary/5 font-medium" : "border-muted hover:border-primary/40")}>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border mr-3 text-xs font-semibold">
                    {String.fromCharCode(65 + q.options.indexOf(opt))}
                  </span>
                  {opt.text}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button variant="outline" disabled={currentQ === 0} onClick={() => setCurrentQ((c) => c - 1)}>Previous</Button>
          {currentQ < questions.length - 1 ? (
            <Button onClick={() => setCurrentQ((c) => c + 1)}>Next</Button>
          ) : (
            <Button onClick={handleSubmit} className="bg-accent hover:bg-accent/90 text-accent-foreground">Submit Quiz</Button>
          )}
        </div>
      </div>
    );
  }

  // RESULTS SCREEN
  if (screen === "results" && result) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="border-0 shadow-sm text-center">
          <CardContent className="py-10 space-y-4">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <Trophy className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">Quiz Complete!</h2>
            <p className="text-4xl font-black text-primary">{result.score}/{result.total}</p>
            <p className="text-muted-foreground">
              {result.score === result.total ? "Perfect score! 🎉" : result.score >= result.total * 0.7 ? "Great job! 👏" : "Keep practicing! 💪"}
            </p>
            <div className="flex justify-center gap-3 pt-4">
              <Button variant="outline" onClick={() => setScreen("setup")}>Back to Tests</Button>
              <Button onClick={startQuiz}>Try Again</Button>
            </div>
          </CardContent>
        </Card>

        <h3 className="text-lg font-semibold">Review Answers</h3>
        <div className="space-y-4">
          {questions.map((q, i) => {
            const detail = result.details.find((d) => d.questionId === q.id);
            return (
              <Card key={q.id} className={cn("border-0 shadow-sm", detail?.correct ? "ring-1 ring-primary/30" : "ring-1 ring-destructive/30")}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    {detail?.correct ? <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" /> : <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />}
                    <p className="font-medium text-sm">{q.text}</p>
                  </div>
                  <div className="ml-8 space-y-2">
                    {q.options.map((opt) => (
                      <div key={opt.id} className={cn("rounded-lg px-3 py-2 text-sm",
                        opt.id === q.correctOptionId && "bg-primary/10 text-primary font-medium",
                        opt.id === detail?.selectedOptionId && opt.id !== q.correctOptionId && "bg-destructive/10 text-destructive line-through"
                      )}>
                        {opt.text}
                        {opt.id === q.correctOptionId && <span className="ml-2 text-xs">✓ Correct</span>}
                        {opt.id === detail?.selectedOptionId && opt.id !== q.correctOptionId && <span className="ml-2 text-xs">✗ Your answer</span>}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
