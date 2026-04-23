import { memo, type ReactNode } from 'react'
import { Handle, Position, type NodeProps } from 'reactflow'
import type { WorkflowNodeData, NodeType } from '@/types'
import { useWorkflowStore } from '@/store/workflowStore'
import { Trash2 } from 'lucide-react'

interface BaseNodeProps {
  id: string
  data: WorkflowNodeData
  selected: boolean
  hasSource?: boolean
  hasTarget?: boolean
  icon: ReactNode
  accent: string
  accentBg: string
  label: string
  subtitle?: string
  children?: ReactNode
}

export const BaseNode = memo(function BaseNode({
  id,
  selected,
  hasSource = true,
  hasTarget = true,
  icon,
  accent,
  accentBg,
  label,
  subtitle,
  children,
}: BaseNodeProps) {
  const { deleteNode, setSelectedNodeId } = useWorkflowStore()

  return (
    <div
      className={`relative min-w-[200px] rounded-xl border transition-all duration-200 cursor-pointer ${
        selected
          ? `border-[${accent}] shadow-lg shadow-[${accent}]/20`
          : 'border-[#1e2d45] hover:border-[#2a3f5f]'
      }`}
      style={{
        background: 'linear-gradient(135deg, #111827 0%, #0f1623 100%)',
        borderColor: selected ? accent : undefined,
        boxShadow: selected ? `0 0 0 1px ${accent}40, 0 8px 32px ${accent}20` : undefined,
      }}
      onClick={() => setSelectedNodeId(id)}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-4 right-4 h-[2px] rounded-full"
        style={{ background: accent }}
      />

      {/* Header */}
      <div className="flex items-start gap-3 p-3 pb-2">
        <div
          className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-0.5"
          style={{ background: accentBg }}
        >
          <span style={{ color: accent }}>{icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-widest mb-0.5" style={{ color: accent }}>
            {label}
          </div>
          <div className="text-sm font-semibold text-white truncate font-display">{subtitle || label}</div>
        </div>
        <button
          className="opacity-0 group-hover:opacity-100 hover:opacity-100 ml-auto p-1 rounded text-[#4a6080] hover:text-red-400 hover:bg-red-400/10 transition-all"
          onClick={(e) => {
            e.stopPropagation()
            deleteNode(id)
          }}
          title="Delete node"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {/* Body */}
      {children && (
        <div className="px-3 pb-3">
          {children}
        </div>
      )}

      {/* Handles */}
      {hasTarget && (
        <Handle
          type="target"
          position={Position.Top}
          className="!w-3 !h-3 !rounded-full !border-2"
          style={{ borderColor: accent, background: '#0a0e1a' }}
        />
      )}
      {hasSource && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!w-3 !h-3 !rounded-full !border-2"
          style={{ borderColor: accent, background: '#0a0e1a' }}
        />
      )}
    </div>
  )
})

// ─── Type-specific nodes ───────────────────────────────────────────────────────

import { Play, CheckSquare, ThumbsUp, Zap, Flag } from 'lucide-react'

const nodeConfig: Record<NodeType, { accent: string; accentBg: string; label: string; icon: ReactNode }> = {
  start: {
    accent: '#10b981',
    accentBg: '#10b98115',
    label: 'Start',
    icon: <Play size={14} />,
  },
  task: {
    accent: '#3b82f6',
    accentBg: '#3b82f615',
    label: 'Task',
    icon: <CheckSquare size={14} />,
  },
  approval: {
    accent: '#8b5cf6',
    accentBg: '#8b5cf615',
    label: 'Approval',
    icon: <ThumbsUp size={14} />,
  },
  auto: {
    accent: '#f59e0b',
    accentBg: '#f59e0b15',
    label: 'Automated Step',
    icon: <Zap size={14} />,
  },
  end: {
    accent: '#ef4444',
    accentBg: '#ef444415',
    label: 'End',
    icon: <Flag size={14} />,
  },
}

function NodeBadge({ text, color }: { text: string; color: string }) {
  return (
    <span
      className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded"
      style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}
    >
      {text}
    </span>
  )
}

// Start Node
export const StartNode = memo(function StartNode({ id, data, selected }: NodeProps<WorkflowNodeData>) {
  const d = data as import('@/types').StartNodeData
  const cfg = nodeConfig.start
  return (
    <div className="group">
      <BaseNode id={id} data={data} selected={selected} hasTarget={false} {...cfg} subtitle={d.title}>
        {d.metadata.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {d.metadata.slice(0, 3).map((m, i) => (
              <NodeBadge key={i} text={`${m.key}: ${m.value}`} color={cfg.accent} />
            ))}
          </div>
        )}
      </BaseNode>
    </div>
  )
})

// Task Node
export const TaskNode = memo(function TaskNode({ id, data, selected }: NodeProps<WorkflowNodeData>) {
  const d = data as import('@/types').TaskNodeData
  const cfg = nodeConfig.task
  return (
    <div className="group">
      <BaseNode id={id} data={data} selected={selected} {...cfg} subtitle={d.title}>
        <div className="space-y-1 mt-1">
          {d.description && (
            <p className="text-[11px] text-[#6b7280] line-clamp-2">{d.description}</p>
          )}
          <div className="flex flex-wrap gap-1">
            {d.assignee && <NodeBadge text={`👤 ${d.assignee}`} color={cfg.accent} />}
            {d.dueDate && <NodeBadge text={`📅 ${d.dueDate}`} color="#6b7280" />}
          </div>
        </div>
      </BaseNode>
    </div>
  )
})

// Approval Node
export const ApprovalNode = memo(function ApprovalNode({ id, data, selected }: NodeProps<WorkflowNodeData>) {
  const d = data as import('@/types').ApprovalNodeData
  const cfg = nodeConfig.approval
  return (
    <div className="group">
      <BaseNode id={id} data={data} selected={selected} {...cfg} subtitle={d.title}>
        <div className="flex flex-wrap gap-1 mt-1">
          {d.approverRole && <NodeBadge text={d.approverRole} color={cfg.accent} />}
          {d.autoApproveThreshold > 0 && (
            <NodeBadge text={`Auto ≤${d.autoApproveThreshold}%`} color="#6b7280" />
          )}
        </div>
      </BaseNode>
    </div>
  )
})

// Automated Step Node
export const AutoNode = memo(function AutoNode({ id, data, selected }: NodeProps<WorkflowNodeData>) {
  const d = data as import('@/types').AutoNodeData
  const cfg = nodeConfig.auto
  return (
    <div className="group">
      <BaseNode id={id} data={data} selected={selected} {...cfg} subtitle={d.title}>
        <div className="flex flex-wrap gap-1 mt-1">
          {d.actionId ? (
            <NodeBadge text={d.actionId} color={cfg.accent} />
          ) : (
            <NodeBadge text="No action selected" color="#ef4444" />
          )}
        </div>
      </BaseNode>
    </div>
  )
})

// End Node
export const EndNode = memo(function EndNode({ id, data, selected }: NodeProps<WorkflowNodeData>) {
  const d = data as import('@/types').EndNodeData
  const cfg = nodeConfig.end
  return (
    <div className="group">
      <BaseNode id={id} data={data} selected={selected} hasSource={false} {...cfg} subtitle="End">
        <div className="flex flex-wrap gap-1 mt-1">
          {d.endMessage && <NodeBadge text={d.endMessage.slice(0, 24)} color={cfg.accent} />}
          {d.summaryFlag && <NodeBadge text="Summary" color="#6b7280" />}
        </div>
      </BaseNode>
    </div>
  )
})

export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  auto: AutoNode,
  end: EndNode,
}
