import { useCallback, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
} from '@xyflow/react';
import DynamicNode from './DynamicNode';
import { useDnD } from './DnDContext';

const nodeTypes = { dynamic: DynamicNode };

export default function FlowCanvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
  const { screenToFlowPosition } = useReactFlow();
  const [draggedType] = useDnD();

  const onConnect = useCallback(
    (params: any) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!draggedType) {
        return;
      }

      const payload = draggedType;
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: `node_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        type: 'dynamic',
        position,
        selected: true,
        data: {
          service: payload.service,
          operation: payload.operation,
          label: payload.label,
          selectedAccounts: '',
          inputs: {},
        },
      };

      setNodes((nds) => nds.map((node) => ({ ...node, selected: false })).concat(newNode));
    },
    [screenToFlowPosition, setNodes, draggedType],
  );

  const onEdgeClick = useCallback((_event: React.MouseEvent, edge: any) => {
    setEdges((eds) => eds.filter((e: any) => e.id !== edge.id));
  }, [setEdges]);

  return (
    <div className="relative h-full w-full overflow-hidden" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onEdgeClick={onEdgeClick}
        deleteKeyCode={['Backspace', 'Delete']}
        defaultEdgeOptions={{
          animated: false,
          style: { stroke: 'rgba(148, 163, 184, 0.55)', strokeWidth: 2.2 },
        }}
        fitView
      >
        <Background gap={28} size={1} color="var(--canvas-grid)" />
        <Controls position="bottom-left" className="flow-controls-offset" />
        <MiniMap
          nodeColor="rgba(45, 212, 191, 0.65)"
          maskColor="rgba(4, 9, 14, 0.68)"
          className="flow-minimap-offset"
        />
      </ReactFlow>
    </div>
  );
}
