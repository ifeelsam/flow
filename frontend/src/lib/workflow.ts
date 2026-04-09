export function generateWorkflowId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `wf_${crypto.randomUUID()}`;
  }

  return `wf_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}
