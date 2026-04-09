import { useState, useRef, useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { Braces } from 'lucide-react';

interface VariablePickerProps {
  currentNodeId: string;
  onInsert: (variable: string) => void;
}

interface UpstreamVariable {
  nodeId: string;
  nodeLabel: string;
  key: string;
  sampleValue: any;
}

/**
 * Walks edges backwards from currentNodeId to find all upstream nodes.
 */
function getUpstreamNodeIds(currentNodeId: string, allEdges: any[]): string[] {
  const upstream: string[] = [];
  const queue = [currentNodeId];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    for (const edge of allEdges) {
      if (edge.target === nodeId && !visited.has(edge.source)) {
        visited.add(edge.source);
        upstream.push(edge.source);
        queue.push(edge.source);
      }
    }
  }

  return upstream;
}

/**
 * Extracts available variables from a node's lastRunOutput or sampleOutput.
 */
function extractVariables(nodeId: string, nodeLabel: string, output: any): UpstreamVariable[] {
  if (output === null || output === undefined) return [];

  // If output is a primitive, show it as a single "value" variable
  if (typeof output !== 'object') {
    return [{ nodeId, nodeLabel, key: '', sampleValue: output }];
  }

  // If output is an object, list each key
  return Object.entries(output).map(([key, val]) => ({
    nodeId,
    nodeLabel,
    key,
    sampleValue: val,
  }));
}

export default function VariablePicker({ currentNodeId, onInsert }: VariablePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { getNodes, getEdges } = useReactFlow();

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const allNodes = getNodes();
  const allEdges = getEdges();
  const upstreamIds = getUpstreamNodeIds(currentNodeId, allEdges);

  // Build list of available variables
  const variables: UpstreamVariable[] = [];
  for (const uid of upstreamIds) {
    const node = allNodes.find(n => n.id === uid);
    if (!node) continue;

    const label = (node.data as any).label || (node.data as any).service || uid;
    const output = (node.data as any).lastRunOutput ?? (node.data as any).sampleOutput;

    if (output !== undefined) {
      variables.push(...extractVariables(uid, label, output));
    } else {
      // Even if no output yet, show the node as available (raw reference)
      variables.push({ nodeId: uid, nodeLabel: label, key: '', sampleValue: '(run pipeline first)' });
    }
  }

  // Filter by search
  const filtered = variables.filter(v => {
    const text = `${v.nodeLabel} ${v.key}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const handleSelect = (v: UpstreamVariable) => {
    // If key is empty, insert just {{nodeId}}, otherwise {{nodeId.key}}
    const variable = v.key ? `{{${v.nodeId}.${v.key}}}` : `{{${v.nodeId}}}`;
    onInsert(variable);
    setIsOpen(false);
    setSearch('');
  };

  const formatSample = (val: any): string => {
    if (val === null || val === undefined) return 'null';
    if (typeof val === 'object') return JSON.stringify(val).slice(0, 40) + '…';
    return String(val).slice(0, 50);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className="rounded-lg border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] p-1.5 text-[var(--text-secondary)] transition hover:border-[rgba(45,212,191,0.18)] hover:text-[var(--accent-primary)]"
        title="Insert variable from upstream node"
      >
        <Braces className="h-3 w-3" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-1.5 w-72 overflow-hidden rounded-[16px] border border-[var(--border-soft)] bg-[rgba(12,18,24,0.96)] shadow-[var(--shadow-lg)] backdrop-blur-xl">
          <div className="border-b border-[var(--border-soft)] p-2.5">
            <input
              type="text"
              placeholder="Search variables..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="field-shell w-full rounded-lg px-2.5 py-1.5 text-[11px] placeholder:text-[var(--text-tertiary)]"
              autoFocus
            />
          </div>

          <div className="soft-scrollbar max-h-48 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-3 text-center text-[10px] text-[var(--text-secondary)]">
                {upstreamIds.length === 0
                  ? 'No upstream nodes connected'
                  : 'No variables found. Run pipeline first to discover outputs.'}
              </div>
            ) : (
              filtered.map((v, i) => (
                <button
                  key={`${v.nodeId}-${v.key}-${i}`}
                  onClick={() => handleSelect(v)}
                  className="group w-full border-b border-[var(--border-soft)] px-2.5 py-2.5 text-left transition last:border-b-0 hover:bg-[rgba(255,255,255,0.04)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
                      {v.nodeLabel}
                    </span>
                    {v.key && (
                      <span className="shrink-0 rounded-full border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-1.5 py-0.5 text-[9px] font-mono text-[var(--text-secondary)]">
                        .{v.key}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 truncate text-[9px] font-mono text-[var(--text-secondary)]">
                    {formatSample(v.sampleValue)}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
