import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTimetableStore } from "@/store/timetableStore";
import * as timetableApi from "@/lib/api/timetable";
import { Upload, Plus, Trash2, Save, Loader2, Calendar, Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Timetable() {
  const { slots, setSlots, addSlot, editSlot, removeSlot } = useTimetableStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    timetableApi.get("user-1").then((data) => { setSlots(data); setLoading(false); });
  }, []);

  const handleUpload = useCallback(async (file: File) => {
    setUploading(true);
    const parsed = await timetableApi.parseImage(file);
    setSlots(parsed);
    setUploading(false);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const handleSave = async () => {
    setSaving(true);
    await timetableApi.save("user-1", slots);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAddSlot = () => {
    addSlot({
      id: "slot-" + Date.now(),
      day: "Monday",
      time: "09:00 - 10:00",
      subject: "",
      room: "",
    });
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Calendar className="h-6 w-6 text-primary" />Timetable</h1>
          <p className="text-muted-foreground">Upload or manage your weekly schedule</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleAddSlot}><Plus className="h-4 w-4 mr-1" />Add Slot</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : saved ? <Check className="h-4 w-4 mr-1" /> : <Save className="h-4 w-4 mr-1" />}
            {saved ? "Saved!" : "Save"}
          </Button>
        </div>
      </div>

      {/* Upload Zone */}
      <Card
        className={`border-2 border-dashed transition-colors cursor-pointer ${dragOver ? "border-primary bg-primary/5" : "border-muted-foreground/20"}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => { const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.onchange = (e: any) => { if (e.target.files[0]) handleUpload(e.target.files[0]); }; inp.click(); }}
      >
        <CardContent className="flex flex-col items-center justify-center py-10 text-center">
          {uploading ? <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" /> : <Upload className="h-8 w-8 text-muted-foreground mb-2" />}
          <p className="font-medium">{uploading ? "Parsing timetable..." : "Drop timetable image here"}</p>
          <p className="text-sm text-muted-foreground">or click to browse</p>
        </CardContent>
      </Card>

      {/* Weekly Grid */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <CardHeader><CardTitle className="text-lg">Weekly Schedule</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium text-muted-foreground">Day</th>
                  <th className="p-3 text-left font-medium text-muted-foreground">Time</th>
                  <th className="p-3 text-left font-medium text-muted-foreground">Subject</th>
                  <th className="p-3 text-left font-medium text-muted-foreground">Room</th>
                  <th className="p-3 w-12"></th>
                </tr>
              </thead>
              <tbody>
                {DAYS.map((day) => {
                  const daySlots = slots.filter((s) => s.day === day);
                  if (daySlots.length === 0) return null;
                  return daySlots.map((slot, idx) => (
                    <tr key={slot.id} className="border-b hover:bg-muted/30 transition-colors">
                      {idx === 0 && (
                        <td className="p-3 font-medium align-top" rowSpan={daySlots.length}>
                          <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{day}</span>
                        </td>
                      )}
                      <td className="p-3">
                        <Input value={slot.time} onChange={(e) => editSlot(slot.id, { time: e.target.value })} className="h-8 text-sm w-36" />
                      </td>
                      <td className="p-3">
                        <Input value={slot.subject} onChange={(e) => editSlot(slot.id, { subject: e.target.value })} className="h-8 text-sm" placeholder="Subject" />
                      </td>
                      <td className="p-3">
                        <Input value={slot.room} onChange={(e) => editSlot(slot.id, { room: e.target.value })} className="h-8 text-sm w-20" placeholder="Room" />
                      </td>
                      <td className="p-3">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeSlot(slot.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
