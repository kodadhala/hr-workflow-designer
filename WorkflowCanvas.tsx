import type { Node, Edge } from 'reactflow'
import type { WorkflowNodeData, ValidationError } from '@/types'

export function validateWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[]
): ValidationError[] {
  const errors: ValidationError[] = []

  if (nodes.length === 0) return errors

  // Must have exactly one start node
  const startNodes = nodes.filter((n) => n.data.type === 'start')
  if (startNodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow must have a Start node.' })
  } else if (startNodes.length > 1) {
    errors.push({ type: 'error', message: 'Workflow can only have one Start node.' })
  }

  // Must have at least one end node
  const endNodes = nodes.filter((n) => n.data.type === 'end')
  if (endNodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow must have an End node.' })
  }

  // All non-start/end nodes need at least one incoming and outgoing edge
  const incomingEdges: Record<string, number> = {}
  const outgoingEdges: Record<string, number> = {}
  edges.forEach((e) => {
    incomingEdges[e.target] = (incomingEdges[e.target] ?? 0) + 1
    outgoingEdges[e.source] = (outgoingEdges[e.source] ?? 0) + 1
  })

  nodes.forEach((node) => {
    const type = node.data.type
    const title = (node.data as Record<string, unknown>).title as string | undefined

    if (type !== 'start' && !incomingEdges[node.id]) {
      errors.push({
        nodeId: node.id,
        type: 'error',
        message: `Node "${title ?? node.id}" has no incoming connection.`,
      })
    }
    if (type !== 'end' && !outgoingEdges[node.id]) {
      errors.push({
        nodeId: node.id,
        type: 'warning',
        message: `Node "${title ?? node.id}" has no outgoing connection.`,
      })
    }
  })

  // Required field checks
  nodes.forEach((node) => {
    const d = node.data
    if (d.type === 'task' && !d.title) {
      errors.push({ nodeId: node.id, type: 'warning', message: 'Task node is missing a title.' })
    }
    if (d.type === 'approval' && !d.approverRole) {
      errors.push({
        nodeId: node.id,
        type: 'warning',
        message: 'Approval node is missing an approver role.',
      })
    }
    if (d.type === 'auto' && !d.actionId) {
      errors.push({
        nodeId: node.id,
        type: 'warning',
        message: 'Automated Step node has no action selected.',
      })
    }
  })

  return errors
}
