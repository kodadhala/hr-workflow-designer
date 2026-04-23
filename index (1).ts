import { useState } from 'react'
import { useWorkflowStore } from '@/store/workflowStore'
import { simulateWorkflow } from '@/api'
import type { SimulationResult, SimulationStep } from '@/types'
import {
  Play,
  X,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  SkipForward,
  Clock,
  Terminal,
  Loader2,
} from 'lucide-react'

interface SimulationPanelProps {
  onClose: () => void
}

const statusConfig = {
  success: { icon: <CheckCircle2 size={14} />, color: '#10b981', label: 'Success' },
  warning: { icon: <AlertTriangle size={14} />, color: '#f59e0b', label: 'Warning' },
  error: { icon: <AlertCircle size={14} />, color: '#ef4444', label: 'Error' },
  skipped: { icon: <SkipForward size={14} />, color: '#6b7280', label: 'Skipped' },
}

function StepRow({ step, index }: { step: SimulationStep; index: number }) {
  const cfg = statusConfig[step.status]
  return (
    <div className="flex gap-3 animate-fade-in" style={{ animationDelay: `${index * 80}ms` }}>
      {/* Timeline line */}
      <div className="flex flex-col items-center">
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: `${cfg.color}20`, color: cfg.color }}
        >
          {cfg.icon}
        </div>
        <div className="w-px flex-1 bg-[#1e2d45] mt-1" />
      </div>

      {/* Content */}
      <div className="flex-1 pb-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white font-display">{step.nodeTitle}</span>
          <div className="flex items-center gap-1 text-[#4a6080]">
            <Clock size={10} />
            <span className="text-[9px] font-mono">{step.duration}ms</span>
          </div>
        </div>
        <div className="text-[10px] font-mono uppercase tracking-widest mt-0.5" style={{ color: cfg.color }}>
          {step.nodeType} · {cfg.label}
        </div>
        <p className="text-xs text-[#6b7280] mt-1">{step.message}</p>
      </div>
    </div>
  )
}

export function SimulationPanel({ onClose }: SimulationPanelProps) {
  const { nodes, edges, validate } = useWorkflowStore()
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSimulate = async () => {
    setLoading(true)
    setResult(null)

    // Run local validation first
    validate()

    // Run simulation
    const res = await simulateWorkflow(nodes as Parameters<typeof simulateWorkflow>[0], edges)
    setResult(res)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-2xl bg-[#0f1623] border border-[#1e2d45] rounded-2xl overflow-hidden shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1e2d45]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#f97316]/20 flex items-center justify-center">
              <Terminal size={14} className="text-[#f97316]" />
            </div>
            <div>
              <div className="text-sm font-display font-semibold text-white">Workflow Sandbox</div>
              <div className="text-[9px] font-mono uppercase tracking-widest text-[#f97316]">
                Simulation Engine
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#4a6080] hover:text-white hover:bg-[#1e2d45] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Workflow summary */}
        <div className="px-5 py-3 border-b border-[#1e2d45] flex gap-4">
          <div className="text-center">
            <div className="text-lg font-display font-bold text-white">{nodes.length}</div>
            <div className="text-[9px] font-mono text-[#4a6080] uppercase tracking-wider">Nodes</div>
          </div>
          <div className="w-px bg-[#1e2d45]" />
          <div className="text-center">
            <div className="text-lg font-display font-bold text-white">{edges.length}</div>
            <div className="text-[9px] font-mono text-[#4a6080] uppercase tracking-wider">Edges</div>
          </div>
          {result && (
            <>
              <div className="w-px bg-[#1e2d45]" />
              <div className="text-center">
                <div
                  className="text-lg font-display font-bold"
                  style={{ color: result.success ? '#10b981' : '#ef4444' }}
                >
                  {result.success ? 'PASS' : 'FAIL'}
                </div>
                <div className="text-[9px] font-mono text-[#4a6080] uppercase tracking-wider">Status</div>
              </div>
              <div className="w-px bg-[#1e2d45]" />
              <div className="text-center">
                <div className="text-lg font-display font-bold text-white">{result.totalDuration}ms</div>
                <div className="text-[9px] font-mono text-[#4a6080] uppercase tracking-wider">Duration</div>
              </div>
            </>
          )}
        </div>

        {/* Body */}
        <div className="p-5 max-h-[50vh] overflow-y-auto">
          {!result && !loading && (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-2xl bg-[#1a2535] flex items-center justify-center mx-auto mb-3">
                <Play size={24} className="text-[#3a5070]" />
              </div>
              <p className="text-sm text-[#6b7280] mb-1">Ready to simulate</p>
              <p className="text-[11px] text-[#3a5070]">
                Click "Run Simulation" to execute your workflow in a safe sandbox environment.
              </p>
            </div>
          )}

          {loading && (
            <div className="text-center py-10">
              <Loader2 size={32} className="animate-spin text-[#f97316] mx-auto mb-3" />
              <p className="text-sm text-[#6b7280]">Simulating workflow…</p>
            </div>
          )}

          {result && (
            <div className="space-y-1">
              {/* Errors */}
              {result.errors.length > 0 && (
                <div className="mb-4 p-3 rounded-xl border border-red-500/30 bg-red-500/10">
                  <div className="text-xs font-mono uppercase tracking-widest text-red-400 mb-2">
                    Validation Errors
                  </div>
                  {result.errors.map((err, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-red-300">
                      <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                      {err}
                    </div>
                  ))}
                </div>
              )}

              {/* Steps */}
              <div className="space-y-0">
                {result.steps.map((step, i) => (
                  <StepRow key={step.nodeId} step={step} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#1e2d45] flex justify-between items-center">
          <div className="text-[10px] font-mono text-[#2a3f5f]">
            {nodes.length === 0 ? 'Add nodes to the canvas to simulate' : `${nodes.length} nodes ready`}
          </div>
          <button
            onClick={handleSimulate}
            disabled={loading || nodes.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#f97316] text-white hover:bg-[#fb923c] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <><Loader2 size={14} className="animate-spin" /> Running…</>
            ) : (
              <><Play size={14} /> Run Simulation</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
