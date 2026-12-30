import { type LucideIcon } from "lucide-react"
import { Input } from "@/components/ui/forms/input"
import { Label } from "@/components/ui/forms/label"
import { Switch } from "@/components/ui/forms/switch"
import { Textarea } from "@/components/ui/forms/textarea"
import { cn } from "@/lib/utils"

export function Field({ label, value, onChange, className, dir }: { label: string; value: string; onChange: (value: string) => void; className?: string; dir?: "ltr" | "rtl" }) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">{label}</Label>
      <Input value={value} onChange={(event) => onChange(event.target.value)} dir={dir} className={cn("h-11 rounded-2xl border-slate-200 bg-white font-semibold shadow-sm", dir === "rtl" && "text-right")} />
    </div>
  )
}

export function TextAreaField({ label, value, onChange, dir }: { label: string; value: string; onChange: (value: string) => void; dir?: "ltr" | "rtl" }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500">{label}</Label>
      <Textarea value={value} onChange={(event) => onChange(event.target.value)} dir={dir} className={cn("min-h-[112px] rounded-2xl border-slate-200 bg-white font-semibold leading-6 shadow-sm", dir === "rtl" && "text-right")} />
    </div>
  )
}

export function IconButton({ label, icon: Icon, onClick, disabled, tone = "default" }: { label: string; icon: LucideIcon; onClick: () => void; disabled?: boolean; tone?: "default" | "danger" }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-xl bg-[#f8f5fb] text-slate-500 transition hover:bg-white hover:text-[hsl(var(--primary))] disabled:cursor-not-allowed disabled:opacity-40",
        tone === "danger" && "text-red-500 hover:text-red-600"
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  )
}

export function ToggleCard({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex h-12 min-w-[180px] cursor-pointer items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4">
      <span className="text-sm font-extrabold text-slate-600">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  )
}
