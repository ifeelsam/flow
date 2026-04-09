import { ReactFlowProvider } from '@xyflow/react';
import FlowCanvas from '../components/FlowCanvas';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { DnDProvider } from '../components/DnDContext';
import NodeDetailPanel from '../components/NodeDetailPanel';

export default function Dashboard() {
  return (
    <div className="app-shell flex min-h-screen w-full overflow-hidden text-[var(--text-primary)]">
      <ReactFlowProvider>
        <DnDProvider>
          <div className="relative min-h-screen w-full overflow-hidden">
            <div className="absolute inset-0 z-0">
              <FlowCanvas />
            </div>

            <div className="pointer-events-none absolute inset-0 z-10">
              <div className="pointer-events-auto absolute inset-y-0 left-0">
                <Sidebar />
              </div>

              <div
                className="pointer-events-auto absolute top-[var(--overlay-gap)] z-20"
                style={{
                  left: 'calc(var(--sidebar-width) + var(--overlay-gap))',
                  right: 'calc(var(--inspector-width) + var(--overlay-gap))',
                }}
              >
                <Topbar />
              </div>

              <div className="pointer-events-auto absolute inset-y-0 right-0">
                <NodeDetailPanel />
              </div>
            </div>
          </div>
        </DnDProvider>
      </ReactFlowProvider>
    </div>
  );
}
