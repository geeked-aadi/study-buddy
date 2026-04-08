import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/store/authStore";
import { useNotesStore } from "@/store/notesStore";
import { useSyllabusStore } from "@/store/syllabusStore";
import { useTimetableStore } from "@/store/timetableStore";
import * as notesApi from "@/lib/api/notes";
import * as syllabusApi from "@/lib/api/syllabus";
import * as timetableApi from "@/lib/api/timetable";
import * as quizApi from "@/lib/api/quiz";
import { ProgressData } from "@/types";
import { BookOpen, StickyNote, Calendar, Trophy, Flame, Target, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const { notes, setNotes } = useNotesStore();
  const { subjects, setSubjects } = useSyllabusStore();
  const { slots, setSlots } = useTimetableStore();
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [notesData, syllabusData, timetableData, progressData] = await Promise.all([
        notesApi.fetchNotes(),
        syllabusApi.getSyllabus(),
        timetableApi.get("user-1"),
        quizApi.getProgress(),
      ]);
      setNotes(notesData);
      setSubjects(syllabusData.subjects);
      setSlots(timetableData);
      setProgress(progressData);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const stats = [
    { title: "Subjects", value: subjects.length, icon: BookOpen, color: "text-primary" },
    { title: "Notes", value: notes.length, icon: StickyNote, color: "text-accent" },
    { title: "Classes Today", value: slots.filter((s) => s.day === ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()]).length, icon: Calendar, color: "text-primary" },
    { title: "Quiz Streak", value: `${progress?.streak || 0} days`, icon: Flame, color: "text-accent" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
        <p className="text-muted-foreground">Here's your learning overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Progress Chart */}
        <Card className="lg:col-span-2 border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" /> Weekly Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={progress?.weeklyScores}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trophy className="h-5 w-5 text-accent" /> Achievements
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Accuracy</span>
              <span className="text-lg font-bold text-primary">{progress?.accuracy}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Quizzes</span>
              <span className="text-lg font-bold">{progress?.totalQuizzes}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Streak</span>
              <span className="text-lg font-bold flex items-center gap-1"><Flame className="h-4 w-4 text-accent" />{progress?.streak}</span>
            </div>
            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground mb-2">Badges</p>
              <div className="flex flex-wrap gap-2">
                {progress?.badges.map((b) => (
                  <span key={b.id} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-medium">
                    {b.icon} {b.title}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Classes */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Target className="h-5 w-5 text-primary" /> Today's Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(() => {
            const today = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()];
            const todaySlots = slots.filter((s) => s.day === today);
            if (todaySlots.length === 0) return <p className="text-sm text-muted-foreground">No classes scheduled for today</p>;
            return (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {todaySlots.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <div className="h-10 w-1 rounded-full bg-primary" />
                    <div>
                      <p className="font-medium text-sm">{s.subject}</p>
                      <p className="text-xs text-muted-foreground">{s.time} · Room {s.room}</p>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </CardContent>
      </Card>
    </div>
  );
}
