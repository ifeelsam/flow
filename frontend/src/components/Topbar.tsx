import { useState, useEffect } from 'react';
import { Play, Save, Loader2, Workflow, Link as LinkIcon, FolderOpen, UserCircle2, MoreVertical, CheckCircle2 } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { useUserStore } from '../store/userStore';
import AccountsModal from './AccountsModal';
import SaveWorkflowModal from './SaveWorkflowModal';
import SavedWorkflowsModal from './SavedWorkflowsModal';
import UserProfileModal from './UserProfileModal';
import { useReactFlow } from '@xyflow/react';
import { generateWorkflowId } from '../lib/workflow';

export default function Topbar() {
  const { isExecuting, execute_workflow, saveWorkflow } = useWorkflowStore();
  const { user, getUser } = useUserStore();
  const { getNodes, getEdges, setNodes } = useReactFlow();
  
  const [isAccountsModalOpen, setIsAccountsModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isSavedWorkflowsModalOpen, setIsSavedWorkflowsModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [workflowId, setWorkflowId] = useState(() => generateWorkflowId());
  
  const [workflowName, setWorkflowName] = useState<string>('');
  const [workflowDescription, setWorkflowDescription] = useState<string>('');
  const [isExistingWorkflow, setIsExistingWorkflow] = useState(false);
  const [isQuickSaving, setIsQuickSaving] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [, setLastRunStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (!user) {
      getUser().catch(console.error);
    }
  }, [user, getUser]);

  const buildPayload = () => {
    const rawNodes = getNodes();
    const rawEdges = getEdges();
    
    const nodesRecord: Record<string, any> = {};
    rawNodes.forEach(rn => {
      nodesRecord[rn.id] = {
        ...rn.data,
        id: rn.id,
        position: rn.position
      };
    });

    const triggerNodeId = Object.keys(nodesRecord).find(
      id => nodesRecord[id].service === 'core' && nodesRecord[id].operation === 'manual_input'
    ) || Object.keys(nodesRecord)[0];

    return {
      workflowId,
      triggerNodeId,
      nodes: nodesRecord,
      edges: rawEdges.map(e => ({
        ...e,
        sourceHandle: e.sourceHandle ?? undefined,
        targetHandle: e.targetHandle ?? undefined,
      })),
    };
  };

  const handleRun = async () => {
    const payload = buildPayload();
    console.log('[DEBUG] <Topbar> Run workflow:', payload.workflowId);
    
    setLastRunStatus('idle');

    try {
      const result = await execute_workflow(payload);
      
      const envelope = result.data;
      if (envelope && typeof envelope === 'object') {
        setNodes((nds: any) => nds.map((n: any) => {
          if (envelope[n.id] !== undefined) {
            return { ...n, data: { ...n.data, lastRunOutput: envelope[n.id] } };
          }
          return n;
        }));
      }
      
      if (result.status_response === 200) {
        setLastRunStatus('success');
      } else {
        setLastRunStatus('error');
      }
    } catch (err) {
      setLastRunStatus('error');
      console.error('[DEBUG] <Topbar> Error during execute_workflow:', err);
    }
  };

  const handleSave = async (saveData: { workflowId: string; name: string; description: string }) => {
    const payload = buildPayload();

    await saveWorkflow({
      workflowId: saveData.workflowId,
      name: saveData.name,
      description: saveData.description,
      triggerNodeId: payload.triggerNodeId,
      nodes: payload.nodes,
      edges: payload.edges,
    });
    
    setWorkflowName(saveData.name);
    setWorkflowDescription(saveData.description);
    setIsExistingWorkflow(true);
  };

  const handleQuickSave = async () => {
    setIsQuickSaving(true);
    try {
      const payload = buildPayload();
      await saveWorkflow({
        workflowId: payload.workflowId,
        name: workflowName,
        description: workflowDescription,
        triggerNodeId: payload.triggerNodeId,
        nodes: payload.nodes,
        edges: payload.edges,
      });
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 2000);
    } catch (err) {
      console.error("[DEBUG] <Topbar> Failed to quick save:", err);
    } finally {
      setIsQuickSaving(false);
    }
  };

  return (
    <div className="px-0">
      <div className="glass-panel flex min-h-[var(--toolbar-height)] items-center justify-between gap-4 rounded-[18px] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,rgba(45,212,191,0.16),rgba(56,189,248,0.16))] text-[var(--accent-primary)] shadow-[inset_0_0_0_1px_rgba(45,212,191,0.14)]">
            <Workflow className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-bold tracking-tight text-[var(--text-primary)]">
              {workflowName || 'Untitled workflow'}
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <button
            onClick={() => setIsAccountsModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.04)] px-3 py-2 text-[13px] font-medium text-[var(--text-primary)] transition hover:border-[rgba(45,212,191,0.22)] hover:bg-[rgba(255,255,255,0.06)]"
          >
            <LinkIcon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            Integrations
          </button>

          <button
            onClick={() => setIsSavedWorkflowsModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.04)] px-3 py-2 text-[13px] font-medium text-[var(--text-primary)] transition hover:border-[rgba(45,212,191,0.22)] hover:bg-[rgba(255,255,255,0.06)]"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[var(--accent-info)]" />
            Browse
          </button>

          {isExistingWorkflow ? (
           <div className="relative flex items-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.04)]">
             <button
               onClick={handleQuickSave}
               disabled={isQuickSaving}
               className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[var(--text-primary)] transition hover:bg-[rgba(255,255,255,0.05)] disabled:opacity-50"
             >
               {isQuickSaving ? (
                 <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-info)]" />
               ) : showSaveSuccess ? (
                 <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-success)]" />
               ) : (
                 <Save className="h-3.5 w-3.5 text-[var(--accent-info)]" />
               )}
               {showSaveSuccess ? 'Saved' : 'Update'}
             </button>
             <button
               onClick={() => setIsSaveModalOpen(true)}
               title="Edit details or Save As"
               className="border-l border-[var(--border-soft)] px-2.5 py-2 text-[var(--text-secondary)] transition hover:bg-[rgba(255,255,255,0.05)] hover:text-[var(--text-primary)]"
             >
               <MoreVertical className="h-3.5 w-3.5" />
             </button>
           </div>
          ) : (
            <button
              onClick={() => setIsSaveModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.04)] px-3 py-2 text-[13px] font-medium text-[var(--text-primary)] transition hover:border-[rgba(45,212,191,0.22)] hover:bg-[rgba(255,255,255,0.06)]"
            >
              <Save className="h-3.5 w-3.5 text-[var(--accent-info)]" />
              Save
            </button>
          )}

          <button
            onClick={handleRun}
            disabled={isExecuting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,var(--accent-primary),var(--accent-info))] px-4 py-2 text-[13px] font-bold text-slate-950 shadow-[0_12px_24px_rgba(45,212,191,0.2)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isExecuting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {isExecuting ? 'Running...' : 'Run workflow'}
          </button>

          <div className="relative ml-0.5">
            <button 
              onClick={() => setIsProfileModalOpen(true)}
              className="flex h-8.5 w-8.5 items-center justify-center overflow-hidden rounded-full border border-[var(--border-soft)] bg-[rgba(255,255,255,0.04)] transition hover:border-[rgba(45,212,191,0.22)]"
            >
              {user?.picture ? (
                 <img src={user.picture} alt={user.name || 'User'} className="w-full h-full object-cover" />
              ) : (
                 <UserCircle2 className="h-4.5 w-4.5 text-[var(--text-secondary)]" />
              )}
            </button>
          </div>
        </div>
      </div>

      <AccountsModal isOpen={isAccountsModalOpen} onClose={() => setIsAccountsModalOpen(false)} />
      <SaveWorkflowModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        workflowId={workflowId}
        onSave={handleSave}
      />
      <SavedWorkflowsModal
        isOpen={isSavedWorkflowsModalOpen}
        onClose={() => setIsSavedWorkflowsModalOpen(false)}
        onLoadWorkflow={(id, name, desc) => {
          setWorkflowId(id);
          setWorkflowName(name || '');
          setWorkflowDescription(desc || '');
          setIsExistingWorkflow(true);
        }}
      />
      <UserProfileModal 
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        user={user}
      />
    </div>
  );
}
