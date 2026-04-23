import { useState } from 'react'
import { useWorkflowStore } from '@/store/workflowStore'
import {
  Play,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Upload,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'

interface ToolbarProps {
  onSimulate: () => void
}

export function Toolbar({ onSimulate }: ToolbarProps) {
  const { undo, redo, clearWorkflow, exportWorkflow, importWorkflow, validate, validationErrors, meta, setMeta, historyIndex, history } =
    useWorkflowStore()
  const [editingName, setEditingName] = useState(false)

  const handleExport = () => {
    const data = exportWorkflow()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${meta.name.replace(/\s+/g, '_')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string)
          importWorkflow(data.nodes ?? [], data.edges ?? [])
          if (data.meta) setMeta(data.meta)
        } catch {
          alert('Invalid workflow JSON file.')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const handleValidate = () => {
    validate()
  }

  const errorCount = validationErrors.filter((e) => e.type === 'error').length
  const warnCount = validationErrors.filter((e) => e.type === 'warning').length
  const hasValidated = validationErrors.length >= 0

  return (
    <div className="h-12 bg-[#0f1623] border-b border-[#1e2d45] flex items-center justify-between px-4 gap-4 flex-shrink-0">
      {/* Left: workflow name */}
      <div className="flex items-center gap-3 min-w-0">
        {editingName ? (
          <input
            autoFocus
            className="bg-transparent border-b border-[#f97316] text-white text-sm font-display font-semibold outline-none px-1 min-w-[180px]"
            value={meta.name}
            onChange={(e) => setMeta({ name: e.target.value })}
            onBlur={() => setEditingName(false)}
            onKeyDown={(e) => e.key === 'Enter' && setEditingName(false)}
          />
        ) : (
          <button
            onClick={() => setEditingName(true)}
            className="text-sm font-display font-semibold text-white hover:text-[#f97316] transition-colors truncate"
            title="Click to rename"
          >
            {meta.name}
          </button>
        )}
        <div className="text-[10px] font-mono text-[#2a3f5f] hidden sm:block">
          {new Date(meta.updatedAt).toLocaleTimeString()}
        </div>
      </div>

      {/* Center: actions */}
      <div className="flex items-center gap-1">
        <ToolBtn
          icon={<Undo2 size={14} />}
          label="Undo"
          onClick={undo}
          disabled={historyIndex <= 0}
        />
        <ToolBtn
          icon={<Redo2 size={14} />}
          label="Redo"
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
        />
        <div className="w-px h-5 bg-[#1e2d45] mx-1" />
        <ToolBtn icon={<Upload size={14} />} label="Import" onClick={handleImport} />
        <ToolBtn icon={<Download size={14} />} label="Export JSON" onClick={handleExport} />
        <div className="w-px h-5 bg-[#1e2d45] mx-1" />
        <ToolBtn
          icon={<ShieldCheck size={14} />}
          label="Validate"
          onClick={handleValidate}
          accent
        />
        <ToolBtn
          icon={<Trash2 size={14} />}
          label="Clear"
          onClick={() => { if (confirm('Clear the entire canvas?')) clearWorkflow() }}
          danger
        />
      </div>

      {/* Right: validation badge + simulate */}
      <div className="flex items-center gap-2">
        {hasValidated && validationErrors.length > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#f59e0b]/30 bg-[#f59e0b]/10">
            <AlertTriangle size={12} className="text-[#f59e0b]" />
            <span className="text-[11px] font-mono text-[#f59e0b]">
              {errorCount > 0 ? `${errorCount} error${errorCount > 1 ? 's' : ''}` : `${warnCount} warning${warnCount > 1 ? 's' : ''}`}
            </span>
          </div>
        )}
        {hasValidated && validationErrors.length === 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#10b981]/30 bg-[#10b981]/10">
            <CheckCircle2 size={12} className="text-[#10b981]" />
            <span className="text-[11px] font-mono text-[#10b981]">Valid</span>
          </div>
        )}

        <button
          onClick={onSimulate}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#f97316] text-white hover:bg-[#fb923c] transition-all"
        >
          <Play size={12} />
          <span className="hidden sm:inline">Simulate</span>
        </button>
      </div>
    </div>
  )
}

function ToolBtn({
  icon,
  label,
  onClick,
  disabled,
  accent,
  danger,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
  accent?: boolean
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
        danger
          ? 'text-[#ef4444] hover:bg-red-500/10'
          : accent
          ? 'text-[#f97316] hover:bg-[#f97316]/10'
          : 'text-[#6b7280] hover:text-white hover:bg-[#1e2d45]'
      }`}
    >
      {icon}
      <span className="hidden md:inline">{label}</span>
    </button>
  )
}
