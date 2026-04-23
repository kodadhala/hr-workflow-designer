import type { Node } from 'reactflow'
import type { WorkflowNodeData, NodeType } from '@/types'

let nodeCount = 0

export function createNode(type: NodeType, position: { x: number; y: number }): Node<WorkflowNodeData> {
  nodeCount++
  const id = `${type}-${Date.now()}-${nodeCount}`

  const dataMap: Record<NodeType, WorkflowNodeData> = {
    start: { type: 'start', title: 'Start', metadata: [] },
    task: {
      type: 'task',
      title: 'New Task',
      description: '',
      assignee: '',
      dueDate: '',
      customFields: [],
    },
    approval: {
      type: 'approval',
      title: 'Approval Step',
      approverRole: 'Manager',
      autoApproveThreshold: 0,
    },
    auto: { type: 'auto', title: 'Automated Step', actionId: '', actionParams: {} },
    end: { type: 'end', endMessage: 'Workflow completed.', summaryFlag: true },
  }

  return {
    id,
    type,
    position,
    data: dataMap[type],
  }
}
