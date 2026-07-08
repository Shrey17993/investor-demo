"use client";

import { useEffect, useRef } from 'react';
import { useTelemetryStore } from '../store/useTelemetryStore';

const ACT_DURATIONS = [15000, 20000, 25000, 15000, 20000, 20000, 30000, 15000];
const TOTAL_DURATION = ACT_DURATIONS.reduce((a, b) => a + b, 0);

export function useDemoSequence() {
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const unsub = useTelemetryStore.subscribe(
      (state, prev) => {
        if (state.demoActive !== prev.demoActive) {
          if (state.demoActive) {
            runAct(state.demoStep || 0);
          } else {
            clearTimers();
          }
        }
        if (state.demoActive && state.demoStep !== prev.demoStep && state.demoStep !== undefined) {
          clearTimers();
          runAct(state.demoStep);
        }
      }
    );

    if (useTelemetryStore.getState().demoActive) {
      runAct(0);
    }

    return () => {
      unsub();
      clearTimers();
    };
  }, []);

  function clearTimers() {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }

  function runAct(actIndex: number) {
    const store = useTelemetryStore.getState();
    if (!store.demoActive) return;

    const act = (actIndex + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
    store.setDemoAct(act);
    store.setDemoPhase('playing');

    switch (act) {
      case 1:
        // ACT 1: Building Wakes Up — AI scan
        if (store.aiScanPhase === 'idle') store.startAIScan();
        store.flyTo([15, 20, 22], [0, 8, 0]);
        store.setHighlightFloor(null);
        store.setDimBuilding(false);
        store.clearRoomGlows();
        break;

      case 2:
        // ACT 2: AI Finds Problems — fly to Floor 11 conference room
        store.flyTo([8 + 4, 11 * 3.5 + 5 + 2, 4], [8, 11 * 3.5 + 5, 0]);
        store.setHighlightFloor(11);
        store.setDimBuilding(true);
        store.setRoomGlow('conf-11-A', 'alert');
        break;

      case 3:
        // ACT 3: AI Explains WHY — reasoning animation
        store.flyTo([8 + 6, 11 * 3.5 + 5 + 1, 4], [8, 11 * 3.5 + 5, 0]);
        store.setHighlightFloor(11);
        store.setDimBuilding(true);
        store.setRoomGlow('conf-11-A', 'alert');
        break;

      case 4:
        // ACT 4: AI Predicts — switch to TOMORROW mode
        store.setActiveTimeMode('TOMORROW');
        store.flyTo([18, 22, 24], [0, 8, 0]);
        store.setHighlightFloor(null);
        store.setDimBuilding(false);
        break;

      case 5:
        // ACT 5: Simulation — heatmap + occupancy slider
        store.setHighlightFloor(null);
        store.setDimBuilding(false);
        store.flyTo([18, 14, 20], [0, 8, 0]);
        store.setLiveSimOccupancy(75);
        store.setShowHeatmap(true);
        break;

      case 6:
        // ACT 6: Portfolio — zoom out
        store.setShowHeatmap(false);
        store.flyTo([0, 55, 75], [0, 0, 0]);
        store.setHighlightFloor(null);
        store.setDimBuilding(false);
        store.enterPortfolio();
        setTimeout(() => {
          if (useTelemetryStore.getState().demoActive) {
            useTelemetryStore.getState().selectPortfolioBuilding('bld-14');
            useTelemetryStore.getState().setRoomGlow('bld-14', 'alert');
          }
        }, 3000);
        break;

      case 7:
        // ACT 7: Magic Moment — copilot query
        store.exitPortfolio();
        store.flyTo([22, 28, 32], [0, 8, 0]);
        store.setHighlightFloor(null);
        store.setDimBuilding(false);
        setTimeout(() => {
          if (useTelemetryStore.getState().demoActive) {
            useTelemetryStore.getState().submitCopilotQuery("Why is electricity high?");
          }
        }, 2000);
        break;

      case 8:
        // ACT 8: Vision Ending
        store.flyTo([0, 60, 80], [0, 0, 0]);
        store.setHighlightFloor(null);
        store.setDimBuilding(false);
        store.setShowVisionEnding(true);
        break;
    }

    // Schedule next act
    if (actIndex < ACT_DURATIONS.length - 1) {
      const t = setTimeout(() => {
        const s = useTelemetryStore.getState();
        if (s.demoActive && s.demoStep === actIndex) {
          s.setDemoPhase('transitioning');
          setTimeout(() => {
            const s2 = useTelemetryStore.getState();
            if (s2.demoActive && s2.demoStep === actIndex) {
              s2.setDemoStep(actIndex + 1);
            }
          }, 800);
        }
      }, ACT_DURATIONS[actIndex]);
      timersRef.current.push(t);
    } else {
      const t = setTimeout(() => {
        const s = useTelemetryStore.getState();
        if (s.demoActive) {
          s.setDemoPhase('complete');
          setTimeout(() => s.setDemoActive(false), 3000);
        }
      }, ACT_DURATIONS[actIndex]);
      timersRef.current.push(t);
    }
  }
}
