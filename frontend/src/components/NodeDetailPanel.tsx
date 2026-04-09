import { useState, useEffect, useCallback } from 'react';
import { useReactFlow, useOnSelectionChange, useStore } from '@xyflow/react';
import { useUserStore } from '../store/userStore';
import { useNodeTestStore } from '../store/nodeTestStore';
import {
  ChevronDown,
  ChevronUp,
  CircleAlert,
  GitBranch,
  Loader2,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Plus,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react';
import VariablePicker from './VariablePicker';
import { getServiceHue, getServiceIcon } from '../lib/serviceIcons';

export default function NodeDetailPanel() {
  const { setNodes } = useReactFlow();
  const { nodeProfilesCache, getNodeProfile, isProfileLoading } = useUserStore();
  const { node_test } = useNodeTestStore();

  const [isOpen, setIsOpen] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isLocalTesting, setIsLocalTesting] = useState(false);
  const [showConfigSection, setShowConfigSection] = useState(true);
  const [showTestResult, setShowTestResult] = useState(true);
  const [showPipelineOutput, setShowPipelineOutput] = useState(true);

  const selectedNode = useStore(
    useCallback(
      (state: any) => {
        if (!selectedNodeId) return null;
        return state.nodes.find((node: any) => node.id === selectedNodeId) || null;
      },
      [selectedNodeId],
    ),
  );

  const nodeData = selectedNode?.data as any;

  useOnSelectionChange({
    onChange: useCallback(({ nodes }: { nodes: any[] }) => {
      if (nodes.length === 1) {
        setSelectedNodeId(nodes[0].id);
        setIsOpen(true);
      }
    }, []),
  });

  const service = nodeData?.service;
  const operation = nodeData?.operation;
  const cacheKey = service && operation ? `${service}_${operation}` : '';
  const profile = cacheKey ? nodeProfilesCache[cacheKey] : null;
  const isRouter = operation === 'router';

  useEffect(() => {
    if (isOpen && selectedNodeId && service && operation && !profile && !isRouter) {
      getNodeProfile(service, operation).catch(console.error);
    }
  }, [getNodeProfile, isOpen, isRouter, operation, profile, selectedNodeId, service]);

  const handleInputChange = (key: string, value: any) => {
    if (!selectedNodeId) return;

    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === selectedNodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              inputs: { ...((node.data as any).inputs || {}), [key]: value },
            },
          };
        }

        return node;
      }),
    );
  };

  const commitDataUpdate = (partialDataPatch: any) => {
    if (!selectedNodeId) return;

    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === selectedNodeId) {
          return { ...node, data: { ...node.data, ...partialDataPatch } };
        }

        return node;
      }),
    );
  };

  const runTestNodeLocally = async () => {
    if (!nodeData || !selectedNodeId) return;

    setIsLocalTesting(true);

    try {
      const res = await node_test(nodeData.service, nodeData.operation, nodeData.selectedAccounts || '', nodeData.inputs || {});
      const result = res?.data || res;

      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === selectedNodeId) {
            return { ...node, data: { ...node.data, testResult: result } };
          }

          return node;
        }),
      );
    } catch (err: any) {
      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === selectedNodeId) {
            return { ...node, data: { ...node.data, testResult: { error: err.message } } };
          }

          return node;
        }),
      );
    }

    setIsLocalTesting(false);
  };

  const addRule = () => {
    const currentRules = nodeData?.inputs?.rules || [];
    const newHandle = `path_${currentRules.length + 1}`;
    commitDataUpdate({
      inputs: {
        ...(nodeData?.inputs || {}),
        rules: [...currentRules, { handle: newHandle, condition: '' }],
      },
    });
  };

  const removeRule = (index: number) => {
    const currentRules = [...(nodeData?.inputs?.rules || [])];
    currentRules.splice(index, 1);

    commitDataUpdate({
      inputs: {
        ...(nodeData?.inputs || {}),
        rules: currentRules,
      },
    });
  };

  const updateRule = (index: number, key: 'handle' | 'condition', value: string) => {
    const currentRules = [...(nodeData?.inputs?.rules || [])];
    currentRules[index] = { ...currentRules[index], [key]: value };

    commitDataUpdate({
      inputs: {
        ...(nodeData?.inputs || {}),
        rules: currentRules,
      },
    });
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-3 top-24 z-20 inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[rgba(12,18,24,0.92)] px-3 py-2 text-[13px] font-medium text-[var(--text-primary)] shadow-[var(--shadow-md)] backdrop-blur-md transition hover:border-[rgba(45,212,191,0.22)]"
        title="Open inspector"
      >
        <PanelRightOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
        Inspector
      </button>
    );
  }

  if (!selectedNode || !nodeData) {
    return (
      <aside className="glass-panel editor-pane flex h-full w-[var(--inspector-width)] shrink-0 flex-col overflow-hidden border-l border-[var(--border-soft)]">
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-4 py-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent-primary)]">Inspector</div>
            <div className="mt-1 text-[15px] font-semibold text-[var(--text-primary)]">Node configuration</div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center p-5">
          <div className="max-w-xs text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[rgba(45,212,191,0.1)] text-[var(--accent-primary)]">
              <Settings2 className="h-5 w-5" />
            </div>
            <div className="mt-3 text-[15px] font-semibold text-[var(--text-primary)]">Select a node</div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              Its settings will appear here.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  const inputs = nodeData.inputs || {};
  const selectedAccounts = nodeData.selectedAccounts || '';
  const configuredFields = Object.entries(inputs).filter(([, value]) => {
    if (Array.isArray(value)) return value.length > 0;
    return value !== '' && value !== undefined && value !== null;
  }).length;

  return (
    <aside className="glass-panel editor-pane flex h-full w-[var(--inspector-width)] shrink-0 flex-col overflow-hidden border-l border-[var(--border-soft)]">
      <div className="border-b border-[var(--border-soft)] px-4 py-3">
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[rgba(255,255,255,0.04)]"
            style={{ boxShadow: `inset 0 0 0 1px ${getServiceHue(service)}22` }}
          >
            <img src={getServiceIcon(service)} alt={nodeData.label} className="h-6 w-6 object-contain" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent-primary)]">Inspector</div>
            <div className="truncate text-[15px] font-semibold text-[var(--text-primary)]">{nodeData.label || service}</div>
            <div className="mt-0.5 truncate text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              {operation?.replace(/_/g, ' ')}
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2 flex items-center gap-3 text-[10px] text-[var(--text-tertiary)]">
          <span>{isRouter ? 'Router' : 'Action'}</span>
          <span>{configuredFields} configured</span>
          <span>{selectedAccounts ? 'Linked' : isRouter ? 'Branching' : 'Pending'}</span>
        </div>
      </div>

      <div className="soft-scrollbar flex-1 overflow-y-auto px-3 py-3">
        <div className="space-y-3">
          <section className="overflow-hidden rounded-[14px] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.015)]">
            <button
              onClick={() => setShowConfigSection((current) => !current)}
              className="flex w-full items-center justify-between px-3 py-2 text-left"
            >
              <div className="flex items-center gap-2">
                <Settings2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">Configuration</span>
              </div>
              {showConfigSection ? <ChevronUp className="h-3.5 w-3.5 text-[var(--text-secondary)]" /> : <ChevronDown className="h-3.5 w-3.5 text-[var(--text-secondary)]" />}
            </button>

            {showConfigSection ? (
              <div className="space-y-2 border-t border-[var(--border-soft)] px-3 py-2.5">
                {isRouter ? (
                  <div className="space-y-3">
                    <div className="rounded-[16px] border border-[rgba(45,212,191,0.16)] bg-[rgba(45,212,191,0.06)] p-2.5 text-[12px] text-[var(--text-secondary)]">
                      <div className="mb-1.5 flex items-center gap-2 font-medium text-[var(--text-primary)]">
                        <GitBranch className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                        Route outputs
                      </div>
                      Define each branch condition and handle name here. The node card on the canvas will update its output handles automatically.
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-tertiary)]">Rules</div>
                      <button
                        onClick={addRule}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[rgba(255,255,255,0.04)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[rgba(45,212,191,0.22)]"
                      >
                        <Plus className="h-3 w-3 text-[var(--accent-primary)]" />
                        Add rule
                      </button>
                    </div>

                    {(inputs.rules || []).map((rule: any, index: number) => (
                      <div key={`${rule.handle}-${index}`} className="rounded-[12px] border border-[var(--border-soft)] bg-[rgba(9,14,20,0.42)] p-2.5">
                        <div className="mb-2.5 flex items-center justify-between gap-3">
                          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-tertiary)]">Rule {index + 1}</span>
                          <button
                            onClick={() => removeRule(index)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] text-[var(--text-secondary)] transition hover:border-[rgba(251,113,133,0.25)] hover:text-[var(--accent-danger)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="space-y-2">
                          <div>
                            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">Condition</label>
                            <input
                              type="text"
                              value={rule.condition}
                              onChange={(event) => updateRule(index, 'condition', event.target.value)}
                              placeholder="{{node_1.score}} > 50"
                              className="field-shell w-full rounded-md px-2.5 py-1.5 text-[12px]"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">Handle name</label>
                            <input
                              type="text"
                              value={rule.handle}
                              onChange={(event) => updateRule(index, 'handle', event.target.value)}
                              placeholder="path_1"
                              className="field-shell w-full rounded-md px-2.5 py-1.5 font-mono text-[12px]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">Fallback handle</label>
                      <input
                        type="text"
                        value={inputs.fallbackHandle || 'fallback_path'}
                        onChange={(event) => commitDataUpdate({ inputs: { ...inputs, fallbackHandle: event.target.value } })}
                        className="field-shell w-full rounded-md px-2.5 py-1.5 font-mono text-[12px]"
                      />
                    </div>
                  </div>
                ) : !profile ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                    {isProfileLoading ? <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" /> : <CircleAlert className="h-4 w-4 text-[var(--accent-warning)]" />}
                    <div className="text-[13px] font-medium text-[var(--text-primary)]">{isProfileLoading ? 'Loading node profile' : 'Profile unavailable'}</div>
                    <div className="max-w-xs text-[12px] text-[var(--text-secondary)]">
                      We could not load the dynamic input schema for this step yet.
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {profile.availableAccounts && profile.availableAccounts.length > 0 ? (
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">Connection</label>
                        <select
                          className="field-shell field-select w-full rounded-lg px-2.5 py-1.5 text-[12px]"
                          value={selectedAccounts}
                          onChange={(event) => commitDataUpdate({ selectedAccounts: event.target.value })}
                        >
                          <option value="">No account selected</option>
                          {profile.availableAccounts.map((account: any) => (
                            <option key={account.connectionId} value={account.identifier}>
                              {account.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}

                    {profile.inputs.map((input: any) => {
                      const value = inputs[input.key] !== undefined ? inputs[input.key] : (input.defaultValue || '');

                      return (
                        <div key={input.key} className="rounded-[12px] border border-[var(--border-soft)] bg-[rgba(9,14,20,0.42)] p-2.5">
                          <div className="mb-1 flex items-center justify-between gap-3">
                            <label className="text-[12px] font-semibold text-[var(--text-primary)]">{input.label}</label>
                            {input.mandatory ? (
                              <span className="rounded-full border border-[rgba(251,113,133,0.2)] bg-[rgba(251,113,133,0.12)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--accent-danger)]">
                                Required
                              </span>
                            ) : null}
                          </div>

                          {/* {input.description ? (
                            <p className="mb-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">{input.description}</p>
                          ) : null} */}

                          {input.type === 'select' ? (
                            <select
                              className="field-shell field-select w-full rounded-md px-2.5 py-1.5 text-[12px]"
                              value={value}
                              onChange={(event) => handleInputChange(input.key, event.target.value)}
                            >
                              <option value="">Select option</option>
                              {input.options?.map((option: any) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          ) : input.type === 'boolean' ? (
                            <label className="inline-flex items-center gap-2 rounded-md border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-2.5 py-1.5 text-[12px] text-[var(--text-primary)]">
                              <input
                                type="checkbox"
                                className="h-3 w-3 rounded border-[var(--border-soft)] bg-transparent text-[var(--accent-primary)]"
                                checked={!!value}
                                onChange={(event) => handleInputChange(input.key, event.target.checked)}
                              />
                              Enable
                            </label>
                          ) : input.type === 'number' ? (
                            <input
                              type="number"
                              className="field-shell w-full rounded-md px-2.5 py-1.5 text-[12px]"
                              value={value}
                              onChange={(event) => handleInputChange(input.key, event.target.value === '' ? '' : parseFloat(event.target.value))}
                              placeholder="Enter a number"
                            />
                          ) : (
                            <div className="relative">
                              <textarea
                                id={`panel-textarea-${selectedNodeId}-${input.key}`}
                                className="field-shell min-h-18 w-full rounded-md px-2.5 py-2 text-[12px]"
                                placeholder="Enter value"
                                value={value}
                                onChange={(event) => handleInputChange(input.key, event.target.value)}
                              />
                              <div className="absolute right-1.5 top-1.5">
                                <VariablePicker
                                  currentNodeId={selectedNodeId!}
                                  onInsert={(variable) => {
                                    const element = document.getElementById(`panel-textarea-${selectedNodeId}-${input.key}`) as HTMLTextAreaElement | null;

                                    if (element) {
                                      const start = element.selectionStart ?? value.length;
                                      const end = element.selectionEnd ?? value.length;
                                      const newValue = value.slice(0, start) + variable + value.slice(end);
                                      handleInputChange(input.key, newValue);
                                    } else {
                                      handleInputChange(input.key, value + variable);
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : null}
          </section>

          <section className="rounded-[14px] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.015)] p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text-primary)]">
                  <Sparkles className="h-3 w-3 text-[var(--accent-primary)]" />
                  Test this node
                </div>
                <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">Run the current inputs only.</p>
              </div>
              <button
                onClick={runTestNodeLocally}
                disabled={isLocalTesting || (!profile && !isRouter)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[linear-gradient(135deg,var(--accent-primary),var(--accent-info))] px-3 py-1.5 text-[12px] font-bold text-slate-950 shadow-[0_8px_18px_rgba(45,212,191,0.14)] transition hover:brightness-105 disabled:opacity-50"
              >
                {isLocalTesting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3 fill-current" />}
                {isRouter ? 'Skip' : 'Test'}
              </button>
            </div>
          </section>

          {nodeData.testResult ? (
            <section className="overflow-hidden rounded-[18px] border border-[rgba(52,211,153,0.18)] bg-[rgba(52,211,153,0.06)]">
              <button
                onClick={() => setShowTestResult((current) => !current)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left"
              >
                <span className="text-[13px] font-semibold text-[var(--accent-success)]">Test result</span>
                {showTestResult ? <ChevronUp className="h-3.5 w-3.5 text-[var(--accent-success)]" /> : <ChevronDown className="h-3.5 w-3.5 text-[var(--accent-success)]" />}
              </button>
              {showTestResult ? (
                <div className="border-t border-[rgba(52,211,153,0.16)] px-3 pb-3 pt-2.5">
                  <pre className="soft-scrollbar max-h-80 overflow-auto whitespace-pre-wrap text-[11px] text-[var(--text-primary)]">{JSON.stringify(nodeData.testResult, null, 2)}</pre>
                </div>
              ) : null}
            </section>
          ) : null}

          {nodeData.lastRunOutput !== undefined ? (
            <section className="overflow-hidden rounded-[18px] border border-[rgba(56,189,248,0.18)] bg-[rgba(56,189,248,0.06)]">
              <button
                onClick={() => setShowPipelineOutput((current) => !current)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left"
              >
                <span className="text-[13px] font-semibold text-[var(--accent-info)]">Pipeline output</span>
                {showPipelineOutput ? <ChevronUp className="h-3.5 w-3.5 text-[var(--accent-info)]" /> : <ChevronDown className="h-3.5 w-3.5 text-[var(--accent-info)]" />}
              </button>
              {showPipelineOutput ? (
                <div className="border-t border-[rgba(56,189,248,0.16)] px-3 pb-3 pt-2.5">
                  <pre className="soft-scrollbar max-h-80 overflow-auto whitespace-pre-wrap text-[11px] text-[var(--text-primary)]">{JSON.stringify(nodeData.lastRunOutput, null, 2)}</pre>
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
