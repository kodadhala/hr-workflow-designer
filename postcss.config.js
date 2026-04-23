import { useEffect, useState } from 'react'
import { useWorkflowStore } from '@/store/workflowStore'
import type {
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutoNodeData,
  EndNodeData,
  AutomationAction,
  KeyValuePair,
} from '@/types'
import { getAutomations } from '@/api'
import { Plus, Trash2, X, ChevronDown } from 'lucide-react'

// ─── Shared form primitives ────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[10px] font-mono uppercase tracking-widest text-[#5a7090] mb-1">
      {children}
    </label>
  )
}

function Input({
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  value: string | number
  onChange: (v: string) => void
  placeholder?: string
  type?: string
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-[#0a0e1a] border border-[#1e2d45] rounded-lg px-3 py-2 text-sm text-white placeholder-[#3a5070] outline-none focus:border-[#f97316] transition-colors font-sans"
    />
  )
}

function Textarea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full bg-[#0a0e1a] border border-[#1e2d45] rounded-lg px-3 py-2 text-sm text-white placeholder-[#3a5070] outline-none focus:border-[#f97316] transition-colors font-sans resize-none"
    />
  )
}

function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#0a0e1a] border border-[#1e2d45] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#f97316] transition-colors appearance-none pr-8 font-sans"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3a5070] pointer-events-none" />
    </div>
  )
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[#9ca3af]">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-5 rounded-full transition-colors ${checked ? 'bg-[#f97316]' : 'bg-[#1e2d45]'}`}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`}
        />
      </button>
    </div>
  )
}

function KeyValueEditor({
  pairs,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
}: {
  pairs: KeyValuePair[]
  onChange: (pairs: KeyValuePair[]) => void
  keyPlaceholder?: string
  valuePlaceholder?: string
}) {
  const add = () => onChange([...pairs, { key: '', value: '' }])
  const remove = (i: number) => onChange(pairs.filter((_, idx) => idx !== i))
  const update = (i: number, field: 'key' | 'value', val: string) => {
    const next = [...pairs]
    next[i] = { ...next[i], [field]: val }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      {pairs.map((p, i) => (
        <div key={i} className="flex gap-2">
          <input
            className="flex-1 bg-[#0a0e1a] border border-[#1e2d45] rounded-lg px-2 py-1.5 text-xs text-white placeholder-[#3a5070] outline-none focus:border-[#f97316] transition-colors"
            placeholder={keyPlaceholder}
            value={p.key}
            onChange={(e) => update(i, 'key', e.target.value)}
          />
          <input
            className="flex-1 bg-[#0a0e1a] border border-[#1e2d45] rounded-lg px-2 py-1.5 text-xs text-white placeholder-[#3a5070] outline-none focus:border-[#f97316] transition-colors"
            placeholder={valuePlaceholder}
            value={p.value}
            onChange={(e) => update(i, 'value', e.target.value)}
          />
          <button
            onClick={() => remove(i)}
            className="p-1.5 rounded-lg text-[#4a6080] hover:text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="flex items-center gap-1.5 text-xs text-[#f97316] hover:text-[#fb923c] transition-colors"
      >
        <Plus size={12} /> Add field
      </button>
    </div>
  )
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="text-[10px] font-mono uppercase tracking-widest text-[#3a5070] py-1 border-b border-[#1a2535]">
        {title}
      </div>
      {children}
    </div>
  )
}

// ─── Node-specific forms ───────────────────────────────────────────────────────

function StartForm({ data, nodeId }: { data: StartNodeData; nodeId: string }) {
  const { updateNodeData } = useWorkflowStore()
  const update = (d: Partial<StartNodeData>) => updateNodeData(nodeId, d)

  return (
    <div className="space-y-4">
      <FormSection title="Basic Info">
        <div>
          <Label>Start Title</Label>
          <Input value={data.title} onChange={(v) => update({ title: v })} placeholder="e.g. Employee Onboarding" />
        </div>
      </FormSection>
      <FormSection title="Metadata">
        <KeyValueEditor pairs={data.metadata} onChange={(metadata) => update({ metadata })} />
      </FormSection>
    </div>
  )
}

function TaskForm({ data, nodeId }: { data: TaskNodeData; nodeId: string }) {
  const { updateNodeData } = useWorkflowStore()
  const update = (d: Partial<TaskNodeData>) => updateNodeData(nodeId, d)

  return (
    <div className="space-y-4">
      <FormSection title="Task Details">
        <div>
          <Label>Title *</Label>
          <Input value={data.title} onChange={(v) => update({ title: v })} placeholder="e.g. Collect Documents" />
        </div>
        <div>
          <Label>Description</Label>
          <Textarea
            value={data.description}
            onChange={(v) => update({ description: v })}
            placeholder="Describe what needs to be done…"
          />
        </div>
      </FormSection>
      <FormSection title="Assignment">
        <div>
          <Label>Assignee</Label>
          <Input value={data.assignee} onChange={(v) => update({ assignee: v })} placeholder="e.g. HR Team, John Doe" />
        </div>
        <div>
          <Label>Due Date</Label>
          <Input type="date" value={data.dueDate} onChange={(v) => update({ dueDate: v })} />
        </div>
      </FormSection>
      <FormSection title="Custom Fields">
        <KeyValueEditor
          pairs={data.customFields}
          onChange={(customFields) => update({ customFields })}
          keyPlaceholder="Field name"
          valuePlaceholder="Default value"
        />
      </FormSection>
    </div>
  )
}

function ApprovalForm({ data, nodeId }: { data: ApprovalNodeData; nodeId: string }) {
  const { updateNodeData } = useWorkflowStore()
  const update = (d: Partial<ApprovalNodeData>) => updateNodeData(nodeId, d)

  const roleOptions = [
    { value: 'Manager', label: 'Manager' },
    { value: 'HRBP', label: 'HR Business Partner' },
    { value: 'Director', label: 'Director' },
    { value: 'VP', label: 'VP' },
    { value: 'CEO', label: 'CEO' },
    { value: 'Custom', label: 'Custom…' },
  ]

  return (
    <div className="space-y-4">
      <FormSection title="Approval Setup">
        <div>
          <Label>Title</Label>
          <Input value={data.title} onChange={(v) => update({ title: v })} placeholder="e.g. Manager Approval" />
        </div>
        <div>
          <Label>Approver Role</Label>
          <Select
            value={data.approverRole}
            onChange={(v) => update({ approverRole: v })}
            options={roleOptions}
            placeholder="Select role…"
          />
        </div>
      </FormSection>
      <FormSection title="Auto-Approve">
        <div>
          <Label>Auto-approve Threshold (%)</Label>
          <Input
            type="number"
            value={data.autoApproveThreshold}
            onChange={(v) => update({ autoApproveThreshold: Number(v) })}
            placeholder="0 = disabled"
          />
          <p className="text-[10px] text-[#4a6080] mt-1">
            If score ≤ threshold, approval is automatic.
          </p>
        </div>
      </FormSection>
    </div>
  )
}

function AutoForm({ data, nodeId }: { data: AutoNodeData; nodeId: string }) {
  const { updateNodeData } = useWorkflowStore()
  const [automations, setAutomations] = useState<AutomationAction[]>([])
  const [loading, setLoading] = useState(true)
  const update = (d: Partial<AutoNodeData>) => updateNodeData(nodeId, d)

  useEffect(() => {
    getAutomations().then((a) => { setAutomations(a); setLoading(false) })
  }, [])

  const selectedAction = automations.find((a) => a.id === data.actionId)

  const handleActionChange = (actionId: string) => {
    const action = automations.find((a) => a.id === actionId)
    const actionParams: Record<string, string> = {}
    action?.params.forEach((p) => { actionParams[p] = '' })
    update({ actionId, actionParams })
  }

  return (
    <div className="space-y-4">
      <FormSection title="Step Configuration">
        <div>
          <Label>Title</Label>
          <Input value={data.title} onChange={(v) => update({ title: v })} placeholder="e.g. Send Welcome Email" />
        </div>
        <div>
          <Label>Action</Label>
          {loading ? (
            <div className="text-xs text-[#4a6080] py-2">Loading automations…</div>
          ) : (
            <Select
              value={data.actionId}
              onChange={handleActionChange}
              options={automations.map((a) => ({ value: a.id, label: a.label }))}
              placeholder="Select an action…"
            />
          )}
        </div>
      </FormSection>

      {selectedAction && selectedAction.params.length > 0 && (
        <FormSection title="Action Parameters">
          {selectedAction.params.map((param) => (
            <div key={param}>
              <Label>{param}</Label>
              <Input
                value={data.actionParams[param] ?? ''}
                onChange={(v) => update({ actionParams: { ...data.actionParams, [param]: v } })}
                placeholder={`Enter ${param}…`}
              />
            </div>
          ))}
        </FormSection>
      )}
    </div>
  )
}

function EndForm({ data, nodeId }: { data: EndNodeData; nodeId: string }) {
  const { updateNodeData } = useWorkflowStore()
  const update = (d: Partial<EndNodeData>) => updateNodeData(nodeId, d)

  return (
    <div className="space-y-4">
      <FormSection title="Completion">
        <div>
          <Label>End Message</Label>
          <Textarea
            value={data.endMessage}
            onChange={(v) => update({ endMessage: v })}
            placeholder="Workflow completed successfully."
            rows={2}
          />
        </div>
        <Toggle
          checked={data.summaryFlag}
          onChange={(v) => update({ summaryFlag: v })}
          label="Generate Summary Report"
        />
      </FormSection>
    </div>
  )
}

// ─── Main NodeFormPanel ────────────────────────────────────────────────────────

const accentMap: Record<string, string> = {
  start: '#10b981',
  task: '#3b82f6',
  approval: '#8b5cf6',
  auto: '#f59e0b',
  end: '#ef4444',
}

const labelMap: Record<string, string> = {
  start: 'Start Node',
  task: 'Task Node',
  approval: 'Approval Node',
  auto: 'Automated Step',
  end: 'End Node',
}

export function NodeFormPanel() {
  const { nodes, selectedNodeId, setSelectedNodeId } = useWorkflowStore()
  const node = nodes.find((n) => n.id === selectedNodeId)

  if (!node) return null

  const { data } = node
  const accent = accentMap[data.type]
  const label = labelMap[data.type]

  const renderForm = () => {
    switch (data.type) {
      case 'start':
        return <StartForm data={data} nodeId={node.id} />
      case 'task':
        return <TaskForm data={data} nodeId={node.id} />
      case 'approval':
        return <ApprovalForm data={data} nodeId={node.id} />
      case 'auto':
        return <AutoForm data={data} nodeId={node.id} />
      case 'end':
        return <EndForm data={data} nodeId={node.id} />
    }
  }

  return (
    <div className="w-80 flex-shrink-0 bg-[#0f1623] border-l border-[#1e2d45] flex flex-col animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e2d45]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: accent }} />
          <span className="text-xs font-mono uppercase tracking-widest" style={{ color: accent }}>
            {label}
          </span>
        </div>
        <button
          onClick={() => setSelectedNodeId(null)}
          className="p-1 rounded text-[#4a6080] hover:text-white hover:bg-[#1e2d45] transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {renderForm()}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[#1e2d45]">
        <div className="text-[10px] font-mono text-[#2a3f5f]">ID: {node.id}</div>
      </div>
    </div>
  )
}
