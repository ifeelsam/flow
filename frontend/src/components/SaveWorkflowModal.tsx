import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, Loader2, AlertTriangle, Lock } from 'lucide-react';

interface SaveWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflowId: string;
  onSave: (data: { workflowId: string; name: string; description: string }) => Promise<void>;
}

export default function SaveWorkflowModal({ isOpen, onClose, workflowId, onSave }: SaveWorkflowModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await onSave({
        workflowId,
        name: name.trim() || 'Untitled Workflow',
        description: description.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save workflow');
    }
    setIsSaving(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-panel-strong w-full max-w-lg overflow-hidden rounded-[30px]">
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-[rgba(56,189,248,0.12)] p-3">
              <Save className="h-5 w-5 text-[var(--accent-info)]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Save workflow</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Store the current canvas with a clear label and description.</p>
            </div>
          </div>
          <button onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-5 p-6">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-tertiary)]">
              <Lock className="h-3 w-3" />
              Workflow ID (Permanent)
            </label>
            <div className="field-shell flex w-full items-center gap-2 rounded-2xl px-3 py-3 font-mono text-sm text-[var(--text-secondary)]">
              <span className="truncate">{workflowId}</span>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[rgba(251,191,36,0.2)] bg-[rgba(251,191,36,0.08)] px-3 py-3">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-warning)]" />
              <p className="text-[11px] leading-relaxed text-[rgba(252,211,77,0.9)]">
                This ID is <strong>permanent and unique</strong>. It was auto-generated when you started this workflow. 
                Once saved, it cannot be changed. The ID near "Flow" in the topbar is for display only during this session — 
                it does <strong>not</strong> change the saved workflow ID. If you need a different ID, create a new workflow.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-tertiary)]">
              Workflow Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Daily Report Generator"
              className="field-shell w-full rounded-2xl px-3 py-3 text-sm placeholder:text-[var(--text-tertiary)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-tertiary)]">
              Description <span className="text-[var(--text-tertiary)]">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this workflow do?"
              rows={3}
              className="field-shell w-full resize-none rounded-2xl px-3 py-3 text-sm placeholder:text-[var(--text-tertiary)]"
            />
          </div>

          {error && (
            <div className="rounded-2xl border border-[rgba(251,113,133,0.24)] bg-[rgba(251,113,133,0.1)] px-3 py-2 text-xs text-[var(--accent-danger)]">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[var(--border-soft)] p-6">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="rounded-2xl border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[rgba(255,255,255,0.05)]"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-2xl bg-[linear-gradient(135deg,var(--accent-primary),var(--accent-info))] px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_14px_30px_rgba(45,212,191,0.22)] transition hover:brightness-105 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Workflow</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
