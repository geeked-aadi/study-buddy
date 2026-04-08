import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSyllabusStore } from "@/store/syllabusStore";
import { useNotesStore } from "@/store/notesStore";
import * as syllabusApi from "@/lib/api/syllabus";
import * as notesApi from "@/lib/api/notes";
import { Subject, Chapter, Topic } from "@/types";
import { Upload, BookOpen, ChevronRight, ChevronDown, FileText, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export default function Syllabus() {
  const { subjects, setSubjects } = useSyllabusStore();
  const { setNotes } = useNotesStore();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());

  useEffect(() => {
    const load = async () => {
      const [syllabusData, notesData] = await Promise.all([syllabusApi.getSyllabus(), notesApi.fetchNotes()]);
      setSubjects(syllabusData.subjects);
      setNotes(notesData);
      if (syllabusData.subjects.length > 0) setSelectedSubject(syllabusData.subjects[0]);
      setLoading(false);
    };
    load();
  }, []);

  const handleUpload = async () => {
    setUploading(true);
    const fakeFile = new File([""], "syllabus.pdf");
    const result = await syllabusApi.parse(fakeFile);
    setSubjects(result.subjects);
    if (result.subjects.length > 0) setSelectedSubject(result.subjects[0]);
    setUploading(false);
  };

  const toggleChapter = (id: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><BookOpen className="h-6 w-6 text-primary" />Syllabus</h1>
          <p className="text-muted-foreground">Browse subjects, chapters and topics</p>
        </div>
        <Button onClick={handleUpload} disabled={uploading}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Upload className="h-4 w-4 mr-1" />}
          Upload Syllabus
        </Button>
      </div>

      <Tabs defaultValue="split">
        <TabsList>
          <TabsTrigger value="split">Split View</TabsTrigger>
          <TabsTrigger value="tree">Tree View</TabsTrigger>
        </TabsList>

        <TabsContent value="split">
          <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
            {/* Subject list */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wide">Subjects</CardTitle></CardHeader>
              <CardContent className="space-y-1 p-3">
                {subjects.map((s) => (
                  <button key={s.id} onClick={() => { setSelectedSubject(s); setSelectedChapter(null); }}
                    className={cn("w-full text-left rounded-lg px-3 py-2.5 text-sm transition-colors", selectedSubject?.id === s.id ? "bg-primary text-primary-foreground font-medium" : "hover:bg-muted")}>
                    {s.title}
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Chapters & Topics */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">{selectedSubject?.title || "Select a Subject"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {selectedSubject?.chapters.map((ch) => (
                  <div key={ch.id}>
                    <button onClick={() => { toggleChapter(ch.id); setSelectedChapter(ch); }}
                      className={cn("w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted", selectedChapter?.id === ch.id && "bg-muted")}>
                      {expandedChapters.has(ch.id) ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                      {ch.title}
                      <span className="ml-auto text-xs text-muted-foreground">{ch.topics.length} topics</span>
                    </button>
                    {expandedChapters.has(ch.id) && (
                      <div className="ml-6 mt-1 space-y-1 border-l-2 border-primary/20 pl-4">
                        {ch.topics.map((t) => (
                          <div key={t.id} className="flex items-start gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted/50">
                            <FileText className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                            <div>
                              <p className="font-medium">{t.title}</p>
                              {t.textSnippet && <p className="text-xs text-muted-foreground mt-0.5">{t.textSnippet}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="tree">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6 space-y-4">
              {subjects.map((s) => (
                <div key={s.id}>
                  <h3 className="text-lg font-bold text-primary mb-2">{s.title}</h3>
                  {s.chapters.map((ch) => (
                    <div key={ch.id} className="ml-4 mb-3">
                      <button onClick={() => toggleChapter(ch.id)} className="flex items-center gap-2 font-medium text-sm mb-1">
                        {expandedChapters.has(ch.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        {ch.title}
                      </button>
                      {expandedChapters.has(ch.id) && (
                        <div className="ml-6 space-y-1 border-l-2 border-muted pl-4">
                          {ch.topics.map((t) => (
                            <div key={t.id} className="text-sm py-1 flex items-center gap-2">
                              <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                              <span>{t.title}</span>
                              {t.textSnippet && <span className="text-xs text-muted-foreground">— {t.textSnippet}</span>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
