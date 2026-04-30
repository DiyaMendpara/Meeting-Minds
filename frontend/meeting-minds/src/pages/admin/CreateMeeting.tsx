import { useRef, useState, type ChangeEvent } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Paperclip, Upload, Loader2, X } from "lucide-react"
import { meetingService } from "@/api/services/meeting.service"

const getDefaultTitle = (value: string) => value.split("\n")[0]?.trim().slice(0, 60) || "Untitled Meeting"

export default function CreateMeeting() {
  const [meetingTitle, setMeetingTitle] = useState("")
  const [notes, setNotes] = useState("")
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const navigate = useNavigate()
  const { user } = useAuth()

  // ... (keeping other lines in mind, wait I should be precise, let's use the exact lines)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFiles = Array.from(event.target.files || [])
    if (nextFiles.length === 0) return

    setSelectedFiles((prev) => {
      const seen = new Set(prev.map((file) => `${file.name}-${file.size}-${file.lastModified}`))
      const uniqueFiles = nextFiles.filter((file) => !seen.has(`${file.name}-${file.size}-${file.lastModified}`))
      return [...prev, ...uniqueFiles]
    })

    event.target.value = ""
  }

  const removeFile = (targetFile: File) => {
    setSelectedFiles((prev) =>
      prev.filter(
        (file) => `${file.name}-${file.size}-${file.lastModified}` !== `${targetFile.name}-${targetFile.size}-${targetFile.lastModified}`,
      ),
    )
  }

  const handleGenerateTasks = async () => {
    setError("")
    const trimmedNotes = notes.trim()
    if (!trimmedNotes && selectedFiles.length === 0) {
      setError("Add raw meeting text or attach at least one file before generating AI review.")
      return
    }

    setIsProcessing(true)

    try {
      const timestamp = new Date().toISOString()
      const title = meetingTitle.trim() || getDefaultTitle(trimmedNotes || selectedFiles[0]?.name || "Meeting")
      const meeting = await meetingService.upload({
        title,
        date: timestamp,
        notes: trimmedNotes,
        files: selectedFiles,
      })

      navigate(`/admin/ai-task-review?meetingId=${meeting.id}`)
    } catch (apiError: any) {
      setError(apiError.response?.data?.message || "Failed to create meeting. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide uppercase text-primary mb-1">Create Meeting</h2>
        <p className="text-muted-foreground">
          Raw text and uploaded files are structured into meeting title, creation date, employees involved, deadlines, and task cues before storage.
        </p>
      </div>

      <div className="rounded-2xl border overflow-hidden shadow-sm">
        <div className="bg-muted/50 border-b px-6 py-4">
          <h3 className="text-lg font-bold">New Meeting Entry</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Input text or upload files for AI structure and task extraction.</p>
        </div>
        
        <div className="p-6 space-y-8">
          <div className="space-y-2">
            <Label htmlFor="meeting-title" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Meeting title</Label>
            <Input
              id="meeting-title"
              placeholder="e.g. Weekly product sync"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              className="rounded-xl border-2 px-4 focus-visible:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Raw meeting text</Label>
            <Textarea
              id="notes"
              placeholder="Paste the transcript, action notes, or meeting summary here..."
              className="min-h-[240px] rounded-2xl border-2 focus-visible:ring-primary/20"
              rows={9}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="meeting-files" className="text-xs uppercase font-bold tracking-wider text-muted-foreground ml-1">Attachments</Label>
            <input
              ref={fileInputRef}
              id="meeting-files"
              type="file"
              accept=".txt,.doc,.docx,.pdf"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />

            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-auto w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-muted/50 bg-muted/20 p-10 text-center transition-colors hover:bg-muted/30 hover:border-primary/30"
            >
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm font-semibold">Choose files to structure and store with this meeting</p>
              <p className="text-xs text-muted-foreground mt-1">Accepts TXT, DOC, DOCX, PDF</p>
            </Button>

            {selectedFiles.length > 0 ? (
              <div className="space-y-2 rounded-2xl border bg-muted/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Pending Uploads ({selectedFiles.length})</p>
                {selectedFiles.map((file) => (
                  <div key={`${file.name}-${file.size}-${file.lastModified}`} className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3 py-2 text-sm shadow-sm transition-all hover:shadow-md">
                    <div className="flex min-w-0 items-center gap-2">
                      <Paperclip className="h-4 w-4 text-primary shrink-0" />
                      <span className="truncate font-medium">{file.name}</span>
                      <span className="text-[10px] text-muted-foreground">({(file.size / 1024).toFixed(1)} KB)</span>
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground hover:bg-[#1e3a5f] hover:text-white transition-all" onClick={() => removeFile(file)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {error ? (
            <div className="rounded-xl bg-destructive/10 p-4 border border-destructive/20 text-destructive text-sm font-medium">
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-6 border-t">
            <Button variant="ghost" className="rounded-xl px-6 hover:bg-[#1e3a5f] hover:text-white transition-all" asChild disabled={isProcessing}>
              <Link to="/admin/meetings/history">Cancel</Link>
            </Button>
            <Button onClick={handleGenerateTasks} disabled={isProcessing} className="rounded-xl shadow-lg shadow-primary/20 px-8">
              {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Process AI analysis
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
