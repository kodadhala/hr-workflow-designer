import { useCallback, type DragEvent } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type ReactFlowInstance,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useWorkflowStore } from '@/store/workflowStore'
import { nodeTypes } from '@/components/nodes'
import { createNode } from '@/utils/nodeFactory'
import type { NodeType } from '@/types'
import { useRef, useState } from 'react'

export function WorkflowCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNodeId,
    addNode,
  } = useWorkflowStore()

  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null)

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      if (!rfInstance || !reactFlowWrapper.current) return

      const type = e.dataTransfer.getData('application/reactflow') as NodeType
      if (!type) return

      const bounds = reactFlowWrapper.current.getBoundingClientRect()
      const position = rfInstance.project({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      })

      addNode(createNode(type, position))
    },
    [rfInstance, addNode]
  )

  return (
    <div ref={reactFlowWrapper} className="flex-1 bg-[#0a0e1a]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setRfInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        onPaneClick={() => setSelectedNodeId(null)}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        defaultEdgeOptions={{
          style: { stroke: '#1e2d45', strokeWidth: 2 },
          animated: false,
        }}
        connectionLineStyle={{ stroke: '#f97316', strokeWidth: 2 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#1a2535"
        />
        <Controls
          style={{
            background: '#0f1623',
            border: '1px solid #1e2d45',
            borderRadius: '12px',
          }}
        />
        <MiniMap
          style={{
            background: '#0f1623',
            border: '1px solid #1e2d45',
            borderRadius: '12px',
          }}
          nodeColor={(node) => {
            const colors: Record<string, string> = {
              start: '#10b981',
              task: '#3b82f6',
              approval: '#8b5cf6',
              auto: '#f59e0b',
              end: '#ef4444',
            }
            return colors[node.type ?? ''] ?? '#1e2d45'
          }}
          maskColor="rgba(10,14,26,0.7)"
        />

        {/* Empty state */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-[#1e2d45] flex items-center justify-center mx-auto mb-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2a3f5f" strokeWidth="1.5">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </div>
              <p className="text-sm font-display font-semibold text-[#3a5070]">Canvas is empty</p>
              <p className="text-xs text-[#2a3f5f] mt-1">Drag nodes from the left panel to get started</p>
            </div>
          </div>
        )}
      </ReactFlow>
    </div>
  )
}
