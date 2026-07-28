'use client';

import { useState, useCallback } from 'react';
import { ProjectDashboard } from '@/components/taro/project-dashboard';
import { TaroApp } from '@/components/taro/taro-app';

type ViewState =
  | { mode: 'dashboard' }
  | { mode: 'workspace'; projectId: string };

export default function Page() {
  const [view, setView] = useState<ViewState>({ mode: 'dashboard' });

  const handleOpenProject = useCallback((projectId: string) => {
    setView({ mode: 'workspace', projectId });
  }, []);

  const handleBackToDashboard = useCallback(() => {
    setView({ mode: 'dashboard' });
  }, []);

  // The whole console sits as one card on a darker desk — see .app-shell.
  return (
    <div className="app-shell">
      <div className="app-card">
        {view.mode === 'workspace' ? (
          <TaroApp
            initialProjectId={view.projectId}
            onBackToDashboard={handleBackToDashboard}
          />
        ) : (
          <ProjectDashboard onOpenProject={handleOpenProject} />
        )}
      </div>
    </div>
  );
}
