import { memo, useMemo, useState } from 'react';
import { Handle, NodeResizeControl, Position, useReactFlow } from '@xyflow/react';
import { Check, Loader2, Play, Trash2, X } from 'lucide-react';
import { useNodeTestStore } from '../store/nodeTestStore';
import { getServiceIcon } from '../lib/serviceIcons';

const DynamicNode = memo(({ id, data, selected }: { id: string; data: any; selected: boolean }) => {
  const { setNodes, setEdges } = useReactFlow();
  const { node_test } = useNodeTestStore();

  const [isLocalTesting, setIsLocalTesting] = useState(false);

  const { service, operation, inputs = {}, selectedAccounts = '' } = data;
  const isRouter = operation === 'router';
  const configuredCount = Object.entries(inputs).filter(([, value]) => {
    if (Array.isArray(value)) return value.length > 0;
    return value !== '' && value !== undefined && value !== null;
  }).length;

  const routerRules = Array.isArray(inputs.rules) ? inputs.rules : [];
  const routeHandles = useMemo(() => {
    if (!isRouter) return [];

    const rules = routerRules.map((rule: any, index: number) => ({
      id: rule.handle || `path_${index + 1}`,
      label: rule.handle || `path_${index + 1}`,
      active: !!rule.condition,
    }));

    rules.push({
      id: inputs.fallbackHandle || 'fallback_path',
      label: inputs.fallbackHandle || 'fallback',
      active: true,
    });

    return rules;
  }, [inputs.fallbackHandle, isRouter, routerRules]);

  const runTestNodeLocally = async () => {
    setIsLocalTesting(true);

    try {
      const res = await node_test(service, operation, selectedAccounts, inputs);
      const result = res?.data || res;

      setNodes((nds) => nds.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, testResult: result } };
        }

        return node;
      }));
    } catch (err: any) {
      setNodes((nds) => nds.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, testResult: { error: err.message } } };
        }

        return node;
      }));
    }

    setIsLocalTesting(false);
  };

  const deleteNode = () => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds: any) => eds.filter((edge: any) => edge.source !== id && edge.target !== id));
  };

  const statusText = (() => {
    if (isRouter) return `${routeHandles.length} paths`;
    if (selectedAccounts) return 'Connected';
    if (configuredCount > 0) return `${configuredCount} configured`;
    return 'Tap to configure';
  })();

  const hasError = Boolean(data?.testResult?.error);
  const isReady = !hasError && (selectedAccounts !== '' || configuredCount > 0 || operation === 'manual_input');
  const iconTone = hasError ? '#fb7185' : isReady ? '#22c55e' : '#2dd4bf';

  return (
    <div
      className="group relative"
      style={{ width: 88 }}
    >
      {selected ? (
        <NodeResizeControl
          minWidth={84}
          maxWidth={120}
          minHeight={84}
          style={{ background: 'transparent', border: 'none' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#97a6b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 20 20 20 20 16" />
            <line x1="14" y1="22" x2="22" y2="14" />
          </svg>
        </NodeResizeControl>
      ) : null}

      <Handle
        type="target"
        position={Position.Left}
        id="target"
        className="!left-[-7px] !h-3 !w-3 !border-2 !border-[rgba(230,238,242,0.92)] !bg-[var(--accent-info)]"
      />

      <div className="relative">
        <div className="absolute left-1/2 top-full mt-2 min-w-max -translate-x-1/2 text-center opacity-0 transition group-hover:opacity-100">
          <div className="text-[10px] text-[var(--text-tertiary)]">{statusText}</div>
        </div>

        <div className="relative">
          <div
            className={`pointer-events-none absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-[115%] gap-1 opacity-0 transition ${
              selected ? 'opacity-100' : 'group-hover:opacity-100'
            }`}
          >
            <button
              onClick={(event) => {
                event.stopPropagation();
                runTestNodeLocally();
              }}
              disabled={isLocalTesting}
              className="pointer-events-auto inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[rgba(10,15,20,0.96)] text-[var(--text-secondary)] transition hover:border-[rgba(45,212,191,0.24)] hover:text-[var(--accent-primary)] disabled:opacity-50"
              title="Test node"
            >
              {isLocalTesting ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <Play className="h-2.5 w-2.5 fill-current" />}
            </button>
            <button
              onClick={(event) => {
                event.stopPropagation();
                deleteNode();
              }}
              className="pointer-events-auto inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[rgba(10,15,20,0.96)] text-[var(--text-secondary)] transition hover:border-[rgba(251,113,133,0.25)] hover:text-[var(--accent-danger)]"
              title="Delete node"
            >
              <Trash2 className="h-2.5 w-2.5" />
            </button>
          </div>

          <div
            className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[22px] border-[3px] bg-[rgba(34,34,34,0.92)] transition"
            style={{
              borderColor: iconTone,
              boxShadow: selected
                ? `0 10px 24px ${iconTone}22`
                : '0 10px 18px rgba(2,8,23,0.18)',
            }}
          >
            <div
              className="absolute inset-[7px] rounded-[16px] border"
              style={{ borderColor: `${iconTone}22` }}
            />
            <img src={getServiceIcon(service)} alt={data.label} draggable={false} className="relative z-10 h-8 w-8 object-contain" />

            <div
              className="absolute bottom-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[rgba(34,34,34,0.96)]"
              style={{ color: iconTone }}
            >
              {hasError ? <X className="h-3.5 w-3.5 stroke-[3]" /> : <Check className="h-3.5 w-3.5 stroke-[3]" />}
            </div>
          </div>
        </div>
      </div>

      {!isRouter ? (
        <Handle
          type="source"
          position={Position.Right}
          id="default"
          className="!right-[9px] !h-3 !w-3 !translate-x-1/2 !border-2 !border-[rgba(230,238,242,0.92)] !bg-[var(--accent-primary)]"
          style={{ top: '50%', transform: 'translateY(-50%) translateX(50%)' }}
        />
      ) : (
        routeHandles.map((route: { id: string; label: string; active: boolean }, index: number) => {
          const top = `${((index + 1) / (routeHandles.length + 1)) * 72 + 4}px`;

          return (
            <Handle
              key={route.id}
              type="source"
              position={Position.Right}
              id={route.id}
              className={`!right-[9px] !h-3 !w-3 !translate-x-1/2 !border-2 !border-[rgba(230,238,242,0.92)] ${
                route.active ? '!bg-[var(--accent-primary)]' : '!bg-[var(--text-tertiary)]'
              }`}
              style={{ top, transform: 'translateY(-50%) translateX(50%)' }}
            />
          );
        })
      )}
    </div>
  );
});

export default DynamicNode;
