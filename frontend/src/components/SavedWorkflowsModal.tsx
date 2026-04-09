import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, FolderOpen, Loader2, Workflow, Clock } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { useReactFlow } from '@xyflow/react';

interface SavedWorkflowsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadWorkflow: (workflowId: string, name: string, description: string) => void;
}

export default function SavedWorkflowsModal({ isOpen, onClose, onLoadWorkflow }: SavedWorkflowsModalProps) {
  const { getAllWorkflowIds, getWorkflowById } = useWorkflowStore();
  const { setNodes, setEdges } = useReactFlow();
  
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [loadingWorkflowId, setLoadingWorkflowId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadWorkflows();
    }
  }, [isOpen]);

  const loadWorkflows = async () => {
    setIsLoadingList(true);
    setError(null);
    try {
      const response = await getAllWorkflowIds();
      if (response.data) {
        setWorkflows(response.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch workflows.');
    } finally {
      setIsLoadingList(false);
    }
  };

  const handleSelectWorkflow = async (workflowId: string) => {
    setLoadingWorkflowId(workflowId);
    setError(null);
    try {
      const response = await getWorkflowById(workflowId);
      const data = response.data;
      if (data) {
        // Map nodes
        const mappedNodes = Object.entries(data.nodes || {}).map(([id, nodeData]: [string, any]) => ({
          id: id,
          type: 'dynamic',
          position: nodeData.position || { x: 0, y: 0 },
          data: {
            ...nodeData,
            service: nodeData.service,
            operation: nodeData.operation,
            selectedAccounts: nodeData.selectedAccounts,
            inputs: nodeData.inputs || {}
          }
        }));

        // Map edges
        const mappedEdges = (data.edges || []).map((edge: any) => ({
          ...edge,
          id: edge.id || `edge-${edge.source}-${edge.target}-${Date.now()}`
        }));

        setNodes(mappedNodes);
        setEdges(mappedEdges);
        
        onLoadWorkflow(data.workflowId || workflowId, data.name, data.description);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch workflow details');
    } finally {
      setLoadingWorkflowId(null);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-panel-strong flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-[30px]">
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] p-6 shrink-0">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-[rgba(56,189,248,0.12)] p-3">
              <FolderOpen className="h-5 w-5 text-[var(--accent-info)]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Saved workflows</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Reopen any saved automation blueprint without touching your backend contracts.</p>
            </div>
          </div>
          <button onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="soft-scrollbar flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 rounded-2xl border border-[rgba(251,113,133,0.24)] bg-[rgba(251,113,133,0.1)] px-4 py-3 text-sm text-[var(--accent-danger)]">
              {error}
            </div>
          )}

          {isLoadingList ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="mb-4 h-8 w-8 animate-spin text-[var(--accent-primary)]" />
              <p className="text-[var(--text-secondary)]">Loading workflows...</p>
            </div>
          ) : workflows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[rgba(255,255,255,0.04)]">
                <Workflow className="h-8 w-8 text-[var(--text-tertiary)]" />
              </div>
              <p className="text-lg font-medium text-[var(--text-primary)]">No workflows found</p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Create and save a workflow to see it here.</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {workflows.map((wf) => (
                <div 
                  key={wf.workflowId || wf._id}
                  onClick={() => !loadingWorkflowId && handleSelectWorkflow(wf.workflowId)}
                  className={`cursor-pointer rounded-[24px] border p-5 transition-all ${
                    loadingWorkflowId === wf.workflowId 
                      ? 'border-[rgba(45,212,191,0.28)] bg-[rgba(45,212,191,0.08)]' 
                      : 'border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(45,212,191,0.22)] hover:bg-[rgba(255,255,255,0.05)]'
                  }`}
                >
                  <div className="flex items-center justify-between pointer-events-none">
                    <div className="flex-1 min-w-0">
                      <h3 className="truncate text-base font-semibold text-[var(--text-primary)]">
                        {wf.name || 'Untitled Workflow'}
                      </h3>
                      <p className="mt-1 truncate text-sm text-[var(--text-secondary)]">
                        {wf.description || 'No description provided'}
                      </p>
                    </div>
                    {loadingWorkflowId === wf.workflowId ? (
                      <Loader2 className="ml-4 h-4 w-4 shrink-0 animate-spin text-[var(--accent-primary)]" />
                    ) : (
                      <div className="ml-4 hidden shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-3 py-1.5 md:flex">
                         <Clock className="h-3 w-3 text-[var(--text-tertiary)]" />
                         <span className="font-mono text-[10px] text-[var(--text-secondary)]">{wf.workflowId}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
