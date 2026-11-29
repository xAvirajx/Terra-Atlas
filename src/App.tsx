/// <reference types="vite/client" />
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AtlasProvider } from './state/AtlasContext';
import { AppShell } from './components/layout/AppShell';
import { AtlasHomePage } from './pages/AtlasHomePage';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';
import { PlanOverview } from './components/plan/PlanOverview';
import { DailyLogger } from './components/logger/DailyLogger';
import { PhysiologyDigestView } from './components/physiology/PhysiologyDigestView';
import { PhysiqueVisualizer } from './components/physique/PhysiqueVisualizer';
import { WorkoutSessionRunner } from './components/workout/WorkoutSessionRunner';

export function App() {
  return (
    <AtlasProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppShell>
          <Routes>
            <Route path="/" element={<AtlasHomePage />} />
            <Route path="/onboarding" element={<OnboardingWizard />} />
            <Route path="/plan" element={<PlanOverview />} />
            <Route path="/log" element={<DailyLogger />} />
            <Route path="/workout" element={<WorkoutSessionRunner />} />
            <Route path="/physiology" element={<PhysiologyDigestView />} />
            <Route path="/physique" element={<PhysiqueVisualizer />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AtlasProvider>
  );
}

export default App;
