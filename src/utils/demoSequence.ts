import { useTelemetryStore } from '@/store/useTelemetryStore';

export function runInvestorDemo() {
  const store = useTelemetryStore.getState();
  if (store.demoActive) return;

  store.startAIStatusCycle();
  store.setDemoActive(true);
  store.setDemoStep(0);
  store.setDemoAct(1);
  store.setDimBuilding(false);
  store.setShowVisionEnding(false);
}
