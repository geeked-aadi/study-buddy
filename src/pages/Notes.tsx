import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNotesStore } from "@/store/notesStore";
import { useSyllabusStore } from "@/store/syllabusStore";
import * as notesApi from "@/lib/api/notes";
import * as syllabusApi from "@/lib/api/syllabus";
import { Note } from "@/types";
import { StickyNote, Bookmark, BookmarkCheck, Download, Search, Eye, ArrowLeft, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function Notes() {
  const { notes, setNotes, toggleBookmark, removeNote } = useNotesStore();
  const { subjects, setSubjects } = useSyllabusStore();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [filterChapter, setFilterChapter] = useState("all");
  const [viewingNote, setViewingNote] = useState<Note | null>(null);

  useEffect(() => {
    const load = async () => {
      const [n, s] = await Promise.all([notesApi.fetchNotes(), syllabusApi.getSyllabus()]);
      setNotes(n);
      setSubjects(s.subjects);
      setLoading(false);
    };
    load();
  }, []);

  const filteredNotes = notes.filter((n) => {
    if (filterSubject !== "all" && n.subjectId !== filterSubject) return false;
    if (filterChapter !== "all" && n.chapterId !== filterChapter) return false;
    if (search && !n.title.toLowerCase().includes(search.toLowerCase()) && !n.content.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const chapters = filterSubject !== "all" ? subjects.find((s) => s.id === filterSubject)?.chapters || [] : [];

  const downloadNote = (note: Note) => {
    const blob = new Blob([note.content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note.title.replace(/\s+/g, "-").toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64" /></div>;

  // Detail view
  if (viewingNote) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setViewingNote(null)} className="gap-2"><ArrowLeft className="h-4 w-4" />Back to Notes</Button>
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-xl">{viewingNote.title}</CardTitle>
              <div className="flex gap-2 mt-2">
                {viewingNote.tags?.map((t) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={() => { toggleBookmark(viewingNote.id); setViewingNote({ ...viewingNote, bookmarked: !viewingNote.bookmarked }); }}>
                {viewingNote.bookmarked ? <BookmarkCheck className="h-5 w-5 text-accent" /> : <Bookmark className="h-5 w-5" />}
              </Button>
              <Button variant="outline" size="sm" onClick={() => downloadNote(viewingNote)}>
                <Download className="h-4 w-4 mr-1" />Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              {viewingNote.content.split("\n").map((line, i) => {
                if (line.startsWith("# ")) return <h1 key={i} className="text-xl font-bold mb-3">{line.slice(2)}</h1>;
                if (line.startsWith("## ")) return <h2 key={i} className="text-lg font-semibold mt-4 mb-2">{line.slice(3)}</h2>;
                if (line.startsWith("- ")) return <li key={i} className="ml-4">{line.slice(2)}</li>;
                if (line.startsWith("> ")) return <blockquote key={i} className="border-l-4 border-primary pl-4 italic text-muted-foreground my-2">{line.slice(2)}</blockquote>;
                if (line.match(/^\d+\.\s/)) return <li key={i} className="ml-4 list-decimal">{line.replace(/^\d+\.\s/, "")}</li>;
                if (line.trim() === "") return <br key={i} />;
                const highlighted = viewingNote.highlights.reduce((acc, h) => acc.replace(h.text, `<mark class="bg-yellow-200 dark:bg-yellow-800 px-0.5 rounded">${h.text}</mark>`), line);
                return <p key={i} className="mb-1" dangerouslySetInnerHTML={{ __html: highlighted.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />;
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><StickyNote className="h-6 w-6 text-primary" />Notes</h1>
        <p className="text-muted-foreground">Browse, filter and manage your notes</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notes..." className="pl-9" />
        </div>
        <Select value={filterSubject} onValueChange={(v) => { setFilterSubject(v); setFilterChapter("all"); }}>
          <SelectTrigger className="w-44"><SelectValue placeholder="All Subjects" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}
          </SelectContent>
        </Select>
        {chapters.length > 0 && (
          <Select value={filterChapter} onValueChange={setFilterChapter}>
            <SelectTrigger className="w-44"><SelectValue placeholder="All Chapters" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Chapters</SelectItem>
              {chapters.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <Card className="border-0 shadow-sm"><CardContent className="py-12 text-center text-muted-foreground">No notes found</CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => (
            <Card key={note.id} className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => setViewingNote(note)}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{note.title}</h3>
                  <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={(e) => { e.stopPropagation(); toggleBookmark(note.id); }}>
                    {note.bookmarked ? <BookmarkCheck className="h-4 w-4 text-accent" /> : <Bookmark className="h-4 w-4 text-muted-foreground" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{note.content.slice(0, 120)}...</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {note.tags?.slice(0, 2).map((t) => <Badge key={t} variant="secondary" className="text-[10px] px-1.5">{t}</Badge>)}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); downloadNote(note); }}>
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
