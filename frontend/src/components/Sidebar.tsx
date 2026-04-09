import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, ChevronDown, ChevronRight, Plus, Search } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { useReactFlow } from '@xyflow/react';
import { useDnD } from './DnDContext';
import { getServiceHue, getServiceIcon } from '../lib/serviceIcons';

export default function Sidebar() {
  const { availableNodesMenu, isMenuLoading, getAvailableNodesMenu } = useUserStore();
  const [expandedServices, setExpandedServices] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const { setNodes } = useReactFlow();
  const [, setDraggedType] = useDnD();

  useEffect(() => {
    if (!availableNodesMenu) {
      getAvailableNodesMenu().catch((err) => console.error('Error fetching nodes menu:', err));
    }
  }, [availableNodesMenu, getAvailableNodesMenu]);

  const toggleService = (service: string) => {
    setExpandedServices(prev => ({ ...prev, [service]: !prev[service] }));
  };

  const filteredMenu = useMemo(() => {
    if (!availableNodesMenu) return [];

    const query = search.trim().toLowerCase();
    if (!query) return availableNodesMenu;

    return availableNodesMenu
      .map((categoryBlock) => {
        const services = categoryBlock.services
          .map((serviceBlock) => {
            const serviceMatch =
              categoryBlock.category.toLowerCase().includes(query) ||
              serviceBlock.label.toLowerCase().includes(query) ||
              serviceBlock.service.toLowerCase().includes(query);

            const operations = serviceBlock.operations.filter((op: any) => {
              if (serviceMatch) return true;
              const opId = typeof op === 'string' ? op : (op.id || '');
              const opLabel = typeof op === 'string' ? op.replace(/_/g, ' ') : (op.label || opId.replace(/_/g, ' '));
              const opDescription = typeof op === 'string' ? '' : (op.description || '');

              return `${opId} ${opLabel} ${opDescription}`.toLowerCase().includes(query);
            });

            return operations.length > 0 ? { ...serviceBlock, operations } : null;
          })
          .filter(Boolean);

        return services.length > 0 ? { ...categoryBlock, services } : null;
      })
      .filter(Boolean) as typeof availableNodesMenu;
  }, [availableNodesMenu, search]);

  const totalOperations = useMemo(
    () =>
      filteredMenu.reduce(
        (count, category) => count + category.services.reduce((serviceCount, service) => serviceCount + service.operations.length, 0),
        0,
      ),
    [filteredMenu],
  );

  const generateNodeId = () => `node_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  const onDragStart = (event: React.DragEvent<HTMLDivElement>, serviceBlock: any, operation: string) => {
    const payload = {
      service: serviceBlock.service,
      operation: operation,
      label: serviceBlock.label
    };
    setDraggedType(payload);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleAddNodeClick = (serviceBlock: any, operation: string) => {
    const newNode = {
      id: generateNodeId(),
      type: 'dynamic',
      position: { x: Math.random() * 500, y: Math.random() * 500 },
      selected: true,
      data: {
        service: serviceBlock.service,
        operation: operation,
        label: serviceBlock.label,
        selectedAccounts: '',
        inputs: {},
      },
    };
    setNodes((nds: any) => nds.map((node: any) => ({ ...node, selected: false })).concat(newNode));
  };

  return (
    <aside className="glass-panel editor-pane flex h-full w-[var(--sidebar-width)] shrink-0 flex-col overflow-hidden border-r border-[var(--border-soft)]">
      <div className="border-b border-[var(--border-soft)] px-4 py-3">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--accent-primary)]">Node Library</h2>
          <div className="text-[11px] text-[var(--text-tertiary)]">{totalOperations}</div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search apps, actions, and triggers"
            className="field-shell w-full rounded-xl py-1 pl-10 pr-3 text-[10px] placeholder:text-[var(--text-tertiary)]"
          />
        </div>
      </div>

      <div className="soft-scrollbar flex-1 overflow-y-auto px-2.5 py-3">
        {isMenuLoading ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-[18px] border border-dashed border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] p-6 text-[var(--text-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" />
            <span className="text-[11px] font-medium">Loading integrations</span>
          </div>
        ) : availableNodesMenu ? (
          <div className="flex flex-col gap-4">
            {filteredMenu.map((categoryBlock) => (
              <section key={categoryBlock.category}>
                <div className="mb-2 flex items-center justify-between px-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--text-tertiary)]">{categoryBlock.category}</div>
                  <div className="text-[10px] text-[var(--text-tertiary)]">
                    {categoryBlock.services.reduce((count, service) => count + service.operations.length, 0)} items
                  </div>
                </div>

                <div className="space-y-1.5">
                  {categoryBlock.services.map((serviceBlock) => {
                    const isExpanded = search ? true : !!expandedServices[serviceBlock.service];

                    return (
                      <div
                        key={serviceBlock.service}
                        className="overflow-hidden rounded-[16px] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.015)] transition-all hover:border-[rgba(45,212,191,0.18)]"
                      >
                        <button
                          onClick={() => toggleService(serviceBlock.service)}
                          className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[rgba(255,255,255,0.04)]"
                              style={{ boxShadow: `inset 0 0 0 1px ${getServiceHue(serviceBlock.service)}22` }}
                            >
                              <img
                                src={getServiceIcon(serviceBlock.service)}
                                alt={serviceBlock.label}
                                className="h-5 w-5 object-contain drop-shadow-sm"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-[13px] font-medium text-[var(--text-primary)]">{serviceBlock.label}</div>
                              <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                                {serviceBlock.operations.length} step{serviceBlock.operations.length === 1 ? '' : 's'}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isExpanded ? (
                              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                            )}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="border-t border-[var(--border-soft)] bg-[rgba(255,255,255,0.01)] px-2 py-1.5">
                            <div className="space-y-1">
                              {serviceBlock.operations.map((op: any) => {
                                const opId = typeof op === 'string' ? op : (op.id || '');
                                const opLabel = typeof op === 'string' ? op.replace(/_/g, ' ') : (op.label || opId.replace(/_/g, ' '));
                                const opDescription = typeof op === 'string' ? '' : (op.description || '');

                                return (
                                  <div
                                    key={opId}
                                    draggable
                                    onDragStart={(event) => onDragStart(event, serviceBlock, opId)}
                                    className="group cursor-grab rounded-[12px] border border-transparent bg-[rgba(9,14,20,0.32)] px-2.5 py-2 active:cursor-grabbing hover:border-[var(--border-soft)] hover:bg-[rgba(9,14,20,0.54)]"
                                  >
                                    <div className="flex items-center justify-between gap-3">
                                      <div className="min-w-0">
                                        <div className="text-[13px] font-medium capitalize text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                                          {opLabel}
                                        </div>
                                        <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">
                                          {opDescription || 'Drag to canvas or add directly'}
                                        </div>
                                      </div>
                                      <button
                                        onClick={() => handleAddNodeClick(serviceBlock, opId)}
                                        className="inline-flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-md border border-[rgba(45,212,191,0.16)] bg-[rgba(45,212,191,0.08)] text-[var(--accent-primary)] transition hover:bg-[rgba(45,212,191,0.16)]"
                                        title="Add node"
                                      >
                                        <Plus className="h-3 w-3" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="rounded-[18px] border border-dashed border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] p-6 text-center text-[11px] text-[var(--text-secondary)]">
            No integrations available
          </div>
        )}
      </div>
    </aside>
  );
}
