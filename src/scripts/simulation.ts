type Mode = 'day' | 'night';
type AcMode = 'cool' | 'heat' | 'fan';
type WasherProgram = 'quick30' | 'eco40' | 'cotton60';
type DeviceId =
  | 'light'
  | 'curtain'
  | 'ac'
  | 'thermostat'
  | 'camera'
  | 'lock'
  | 'plug'
  | 'washer'
  | 'robot';
type ScenarioId = 'home' | 'night' | 'away' | 'cleaning';

interface HotspotPoint {
  x: number;
  y: number;
  xPct: number;
  yPct: number;
}

type HotspotsMap = {
  viewBox: [number, number];
} & Record<DeviceId, HotspotPoint>;

interface SimDict {
  lang: 'tr' | 'en';
  devices: Record<DeviceId, string>;
  status: {
    on: string;
    off: string;
    lightOn: string;
    lightShortOn: string;
    curtainOpen: string;
    curtainPartial: string;
    curtainClosed: string;
    acCool: string;
    acHeat: string;
    acFan: string;
    thermoTarget: string;
    cameraOn: string;
    lockLocked: string;
    lockUnlocked: string;
    plugOn: string;
    plugOff: string;
    washerRunning: string;
    washerIdle: string;
    robotCleaning: string;
    robotDocked: string;
  };
  metrics: {
    locked: string;
    unlocked: string;
  };
  controls: {
    degreeValueText: string;
    percentValueText: string;
    washerMinUnit: string;
    washerStart: string;
    washerStop: string;
  };
  hotspotAria: string;
  toasts: {
    motionDetected: string;
    doorUnlocked: string;
    washerDone: string;
  };
  summary: {
    day: string;
    night: string;
    template: string;
  };
}

interface SimState {
  mode: Mode;
  light: { on: boolean; brightness: number };
  curtain: { open: number };
  ac: { on: boolean; mode: AcMode; target: number; fan: 1 | 2 | 3 };
  thermostat: { on: boolean; target: number };
  camera: { on: boolean };
  lock: { locked: boolean };
  plug: { on: boolean };
  washer: { running: boolean; program: WasherProgram; remaining: number };
  robot: { cleaning: boolean };
  indoor: number;
  activeScenario: ScenarioId;
  selectedDevice: DeviceId | null;
  tooltipVisible: boolean;
  tooltipUserOpened: boolean;
}

const PROGRAM_MINUTES: Record<WasherProgram, number> = {
  quick30: 38,
  eco40: 55,
  cotton60: 75,
};

const DETAIL_DEVICES = new Set<DeviceId>(['thermostat', 'ac', 'curtain', 'washer']);

// Closed loop offsets (viewBox units) keeping the robot strictly inside the rug rectangle
const ROBOT_PATH: [number, number][] = [
  [0, 0],
  [18, 11],
  [-20, 38],
  [-64, 54],
  [-92, 34],
  [-36, 26],
];

const SCENARIO_PRESETS: Record<
  ScenarioId,
  Omit<SimState, 'indoor' | 'activeScenario' | 'selectedDevice' | 'tooltipVisible' | 'tooltipUserOpened'>
> = {
  home: {
    mode: 'day',
    light: { on: true, brightness: 80 },
    curtain: { open: 100 },
    ac: { on: true, mode: 'cool', target: 24, fan: 2 },
    thermostat: { on: true, target: 22 },
    camera: { on: true },
    lock: { locked: true },
    plug: { on: false },
    washer: { running: false, program: 'quick30', remaining: 38 },
    robot: { cleaning: false },
  },
  night: {
    mode: 'night',
    light: { on: true, brightness: 25 },
    curtain: { open: 0 },
    ac: { on: false, mode: 'cool', target: 24, fan: 2 },
    thermostat: { on: true, target: 20 },
    camera: { on: true },
    lock: { locked: true },
    plug: { on: false },
    washer: { running: false, program: 'quick30', remaining: 38 },
    robot: { cleaning: false },
  },
  away: {
    mode: 'day',
    light: { on: false, brightness: 80 },
    curtain: { open: 40 },
    ac: { on: false, mode: 'cool', target: 24, fan: 2 },
    thermostat: { on: true, target: 18 },
    camera: { on: true },
    lock: { locked: true },
    plug: { on: false },
    washer: { running: false, program: 'quick30', remaining: 38 },
    robot: { cleaning: true },
  },
  cleaning: {
    mode: 'day',
    light: { on: true, brightness: 100 },
    curtain: { open: 100 },
    ac: { on: false, mode: 'cool', target: 24, fan: 2 },
    thermostat: { on: true, target: 22 },
    camera: { on: true },
    lock: { locked: true },
    plug: { on: true },
    washer: { running: true, program: 'quick30', remaining: 38 },
    robot: { cleaning: true },
  },
};

function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function initSimulation(): void {
  const root = document.querySelector<HTMLElement>('[data-sim-root]');
  if (!root) return;

  const dictEl = root.querySelector<HTMLScriptElement>('#sim-i18n-data');
  const stageEl = root.querySelector<HTMLElement>('[data-sim-stage]');
  const svgEl = root.querySelector<SVGSVGElement>('#sim-room');
  if (!dictEl || !stageEl || !svgEl) return;

  const dict: SimDict = JSON.parse(dictEl.textContent || '{}');
  const hotspots: HotspotsMap = JSON.parse(stageEl.dataset.hotspots || '{}');
  const [vbW, vbH] = hotspots.viewBox || [640, 520];

  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = reducedMotionMq.matches;
  reducedMotionMq.addEventListener('change', (ev) => {
    isReducedMotion = ev.matches;
    if (isReducedMotion) {
      resetRobotPosition();
    } else if (state.robot.cleaning) {
      startRobotLoop();
    }
  });

  // Single source of truth state
  const state: SimState = {
    ...structuredClone(SCENARIO_PRESETS.home),
    indoor: 22.0,
    activeScenario: 'home',
    selectedDevice: 'light',
    tooltipVisible: true,
    tooltipUserOpened: false,
  };

  // Cached DOM references
  const tooltipEl = root.querySelector<HTMLElement>('[data-sim-tooltip]');
  const tooltipNameEl = root.querySelector<HTMLElement>('[data-tooltip-name]');
  const tooltipStatusEl = root.querySelector<HTMLElement>('[data-tooltip-status]');
  const summaryEl = root.querySelector<HTMLElement>('[data-sim-summary]');
  const toastStackEl = root.querySelector<HTMLElement>('[data-sim-toasts]');
  const robotGroup = svgEl.querySelector<SVGGElement>('#robot');
  const robotHotspot = root.querySelector<HTMLButtonElement>('[data-hotspot="robot"]');

  const metricIndoorEl = root.querySelector<HTMLElement>('[data-metric="indoor"]');
  const metricPowerEl = root.querySelector<HTMLElement>('[data-metric="power"]');
  const metricSavingsEl = root.querySelector<HTMLElement>('[data-metric="savings"]');
  const securityDotEl = root.querySelector<HTMLElement>('[data-security-dot]');
  const securityTextEl = root.querySelector<HTMLElement>('[data-security-text]');

  const thermoValueEl = root.querySelector<HTMLElement>('[data-thermo-value]');
  const thermoSlider = root.querySelector<HTMLInputElement>('[data-thermo-slider]');
  const acTempValueEl = root.querySelector<HTMLElement>('[data-ac-temp-value]');
  const curtainValueEl = root.querySelector<HTMLElement>('[data-curtain-value]');
  const curtainSlider = root.querySelector<HTMLInputElement>('[data-curtain-slider]');
  const washerSelect = root.querySelector<HTMLSelectElement>('[data-washer-program]');
  const washerRemainingEl = root.querySelector<HTMLElement>('[data-washer-remaining]');
  const washerToggleBtn = root.querySelector<HTMLButtonElement>('[data-washer-toggle]');

  const scenarioBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-scenario]'));
  const modeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mode-btn]'));
  const acModeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ac-mode]'));
  const acFanBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ac-fan]'));
  const hotspotBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-hotspot]'));
  const deviceRows = Array.from(root.querySelectorAll<HTMLElement>('[data-device-row]'));
  const detailCards = Array.from(root.querySelectorAll<HTMLElement>('[data-detail-card]'));

  const switches = new Map<DeviceId, HTMLButtonElement>();
  const statusEls = new Map<DeviceId, HTMLElement>();
  root.querySelectorAll<HTMLButtonElement>('[data-device-switch]').forEach((btn) => {
    switches.set(btn.dataset.deviceSwitch as DeviceId, btn);
  });
  root.querySelectorAll<HTMLElement>('[data-device-status]').forEach((el) => {
    statusEls.set(el.dataset.deviceStatus as DeviceId, el);
  });

  // Visibility tracking
  let stageInView = true;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        stageInView = entries[0]?.isIntersecting ?? true;
        if (stageInView && state.robot.cleaning && !isReducedMotion) {
          startRobotLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(stageEl);
  }

  function isActiveTabAndView(): boolean {
    return !document.hidden && stageInView;
  }

  // ---- Status string builders (100% dictionary-driven) ----
  function getDeviceStatus(id: DeviceId, short = false): string {
    const s = dict.status;
    switch (id) {
      case 'light':
        if (!state.light.on || state.light.brightness <= 0) return s.off;
        return fmt(short ? s.lightShortOn : s.lightOn, { pct: state.light.brightness });
      case 'curtain':
        if (state.curtain.open <= 0) return s.curtainClosed;
        if (state.curtain.open < 50) return fmt(s.curtainPartial, { pct: state.curtain.open });
        return fmt(s.curtainOpen, { pct: state.curtain.open });
      case 'ac':
        if (!state.ac.on) return s.off;
        if (state.ac.mode === 'cool') return fmt(s.acCool, { temp: state.ac.target });
        if (state.ac.mode === 'heat') return fmt(s.acHeat, { temp: state.ac.target });
        return fmt(s.acFan, { temp: state.ac.target });
      case 'thermostat':
        return state.thermostat.on ? fmt(s.thermoTarget, { temp: state.thermostat.target }) : s.off;
      case 'camera':
        return state.camera.on ? s.cameraOn : s.off;
      case 'lock':
        return state.lock.locked ? s.lockLocked : s.lockUnlocked;
      case 'plug':
        return state.plug.on ? s.plugOn : s.plugOff;
      case 'washer':
        return state.washer.running
          ? fmt(s.washerRunning, { min: state.washer.remaining })
          : s.washerIdle;
      case 'robot':
        return state.robot.cleaning ? s.robotCleaning : s.robotDocked;
    }
  }

  function isDeviceOn(id: DeviceId): boolean {
    switch (id) {
      case 'light':
        return state.light.on;
      case 'curtain':
        return state.curtain.open >= 50;
      case 'ac':
        return state.ac.on;
      case 'thermostat':
        return state.thermostat.on;
      case 'camera':
        return state.camera.on;
      case 'lock':
        return state.lock.locked;
      case 'plug':
        return state.plug.on;
      case 'washer':
        return state.washer.running;
      case 'robot':
        return state.robot.cleaning;
    }
  }

  // ---- Calculations ----
  function computePowerW(): number {
    let w = 40;
    if (state.light.on) w += (state.light.brightness / 100) * 12;
    if (state.ac.on) {
      w += state.ac.mode === 'cool' ? 285 : state.ac.mode === 'heat' ? 220 : 30;
    }
    if (state.thermostat.on && state.indoor < state.thermostat.target - 0.2) {
      w += 150;
    }
    if (state.camera.on) w += 5;
    if (state.plug.on) w += 100;
    if (state.washer.running) w += 400;
    if (state.robot.cleaning) w += 25;
    return w;
  }

  function computeSavingsTl(w: number): number {
    return Math.max(0, Math.round(1150 - (w / 1000) * 24 * 30 * 3.0));
  }

  // ---- Accessible Toast System ----
  function showToast(message: string, variant: 'info' | 'warn' = 'info'): void {
    if (!toastStackEl) return;
    const toast = document.createElement('div');
    toast.className = `sim-toast ${variant === 'warn' ? 'sim-toast--warn' : ''}`;
    toast.textContent = message;
    toast.tabIndex = 0;

    let remainingMs = 4000;
    let startedAt = Date.now();
    let timerId: number | undefined;

    const removeToast = () => {
      window.clearTimeout(timerId);
      toast.remove();
    };

    const startTimer = () => {
      startedAt = Date.now();
      timerId = window.setTimeout(removeToast, remainingMs);
    };

    const pauseTimer = () => {
      window.clearTimeout(timerId);
      remainingMs = Math.max(400, remainingMs - (Date.now() - startedAt));
    };

    toast.addEventListener('mouseenter', pauseTimer);
    toast.addEventListener('focusin', pauseTimer);
    toast.addEventListener('mouseleave', startTimer);
    toast.addEventListener('focusout', startTimer);

    toastStackEl.appendChild(toast);
    startTimer();
  }

  // ---- Debounced Scene Summary (aria-live="polite") ----
  let summaryTimer: number | undefined;
  function scheduleSummaryAnnouncement(): void {
    if (!summaryEl) return;
    window.clearTimeout(summaryTimer);
    summaryTimer = window.setTimeout(() => {
      const text = fmt(dict.summary.template, {
        mode: state.mode === 'day' ? dict.summary.day : dict.summary.night,
        light: getDeviceStatus('light', true),
        curtain: getDeviceStatus('curtain', true),
        ac: getDeviceStatus('ac', true),
        thermostat: getDeviceStatus('thermostat', true),
        lock: getDeviceStatus('lock', true),
        camera: getDeviceStatus('camera', true),
      });
      summaryEl.textContent = text;
    }, 600);
  }

  // ---- Robot Vacuum rAF Path Loop ----
  let robotRafId: number | null = null;
  let robotOffset: [number, number] = [0, 0];
  let robotProgress = 0;
  let lastFrameTime = 0;

  function applyRobotTransform(dx: number, dy: number): void {
    robotOffset = [dx, dy];
    if (robotGroup) {
      robotGroup.setAttribute('transform', dx === 0 && dy === 0 ? '' : `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`);
    }
    const base = hotspots.robot;
    if (base && robotHotspot) {
      const xPct = ((base.x + dx) / vbW) * 100;
      const yPct = ((base.y + dy) / vbH) * 100;
      robotHotspot.style.left = `${xPct.toFixed(2)}%`;
      robotHotspot.style.top = `${yPct.toFixed(2)}%`;
      if (state.selectedDevice === 'robot' && state.tooltipVisible && tooltipEl) {
        tooltipEl.style.left = `${xPct.toFixed(2)}%`;
        tooltipEl.style.top = `${yPct.toFixed(2)}%`;
      }
    }
  }

  function resetRobotPosition(): void {
    if (robotRafId !== null) {
      cancelAnimationFrame(robotRafId);
      robotRafId = null;
    }
    robotProgress = 0;
    applyRobotTransform(0, 0);
  }

  function stepRobot(now: number): void {
    if (!isActiveTabAndView() || isReducedMotion) {
      robotRafId = null;
      return;
    }
    const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.1) : 0.016;
    lastFrameTime = now;

    if (state.robot.cleaning) {
      // Complete loop every 16 seconds
      robotProgress = (robotProgress + dt / 16) % 1;
      const segCount = ROBOT_PATH.length;
      const scaled = robotProgress * segCount;
      const idx = Math.floor(scaled) % segCount;
      const nextIdx = (idx + 1) % segCount;
      const frac = scaled - Math.floor(scaled);
      // Smoothstep easing between waypoints
      const t = frac * frac * (3 - 2 * frac);
      const [x1, y1] = ROBOT_PATH[idx];
      const [x2, y2] = ROBOT_PATH[nextIdx];
      applyRobotTransform(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
      robotRafId = requestAnimationFrame(stepRobot);
    } else {
      // Smoothly return to dock
      const [cx, cy] = robotOffset;
      const dist = Math.hypot(cx, cy);
      if (dist < 0.6) {
        applyRobotTransform(0, 0);
        robotProgress = 0;
        robotRafId = null;
      } else {
        const factor = Math.min(1, dt * 4.5);
        applyRobotTransform(cx * (1 - factor), cy * (1 - factor));
        robotRafId = requestAnimationFrame(stepRobot);
      }
    }
  }

  function startRobotLoop(): void {
    if (isReducedMotion) {
      resetRobotPosition();
      return;
    }
    if (robotRafId === null) {
      lastFrameTime = 0;
      robotRafId = requestAnimationFrame(stepRobot);
    }
  }

  // ---- Tooltip Positioning ----
  function updateTooltip(): void {
    if (!tooltipEl || !tooltipNameEl || !tooltipStatusEl) return;
    const id = state.selectedDevice;
    if (!id || !state.tooltipVisible) {
      tooltipEl.hidden = true;
      return;
    }
    const pt = hotspots[id];
    if (!pt) return;

    const dx = id === 'robot' ? robotOffset[0] : 0;
    const dy = id === 'robot' ? robotOffset[1] : 0;
    const xPct = ((pt.x + dx) / vbW) * 100;
    const yPct = ((pt.y + dy) / vbH) * 100;

    tooltipEl.hidden = false;
    tooltipEl.classList.toggle('is-user-opened', state.tooltipUserOpened);
    tooltipEl.classList.toggle('is-below', yPct < 24);
    tooltipEl.style.left = `${xPct.toFixed(2)}%`;
    tooltipEl.style.top = `${yPct.toFixed(2)}%`;

    let shiftX = '-50%';
    if (xPct < 22) shiftX = '-24%';
    else if (xPct > 72) shiftX = '-76%';
    tooltipEl.style.setProperty('--tip-shift-x', shiftX);

    tooltipNameEl.textContent = dict.devices[id];
    tooltipStatusEl.textContent = getDeviceStatus(id, true);
  }

  // ---- Master Render Function ----
  function render(announce = false): void {
    // 1. SVG attributes & custom properties
    svgEl.dataset.mode = state.mode;
    svgEl.dataset.light = state.light.on && state.light.brightness > 0 ? 'on' : 'off';
    svgEl.style.setProperty(
      '--lamp-opacity',
      state.light.on ? (state.light.brightness / 100).toFixed(2) : '0'
    );

    const curtainOpen = state.curtain.open >= 50;
    svgEl.dataset.curtain = curtainOpen ? 'open' : 'closed';
    const sunOpacity = state.mode === 'day' && curtainOpen ? state.curtain.open / 100 : 0;
    svgEl.style.setProperty('--sun-opacity', sunOpacity.toFixed(2));

    svgEl.dataset.ac = state.ac.on ? state.ac.mode : 'off';

    let thermoState = 'off';
    if (state.thermostat.on) {
      if (state.ac.on && state.ac.mode === 'cool' && state.indoor < state.thermostat.target) {
        thermoState = 'cool';
      } else if (state.indoor < state.thermostat.target - 0.2) {
        thermoState = 'heat';
      } else {
        thermoState = 'idle';
      }
    }
    svgEl.dataset.thermo = thermoState;

    svgEl.dataset.camera = state.camera.on ? 'on' : 'off';
    svgEl.dataset.lock = state.lock.locked ? 'locked' : 'unlocked';
    svgEl.dataset.plug = state.plug.on ? 'on' : 'off';
    svgEl.dataset.washer = state.washer.running ? 'running' : 'idle';
    svgEl.dataset.robot = state.robot.cleaning ? 'cleaning' : 'docked';

    const tempTint = state.indoor < 21.5 ? 'cool' : state.indoor > 24.5 ? 'warm' : 'neutral';
    svgEl.dataset.tempTint = tempTint;

    // 2. Robot animation state
    if (state.robot.cleaning) {
      startRobotLoop();
    } else if (robotOffset[0] !== 0 || robotOffset[1] !== 0) {
      if (isReducedMotion) resetRobotPosition();
      else startRobotLoop();
    }

    // 3. Scenario chips
    scenarioBtns.forEach((btn) => {
      const active = btn.dataset.scenario === state.activeScenario;
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
      btn.classList.toggle('is-active', active);
    });

    // 4. Day/Night control
    modeBtns.forEach((btn) => {
      const active = btn.dataset.modeBtn === state.mode;
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
      btn.classList.toggle('is-active', active);
    });

    // 5. Metrics
    const powerW = computePowerW();
    const savingsTl = computeSavingsTl(powerW);
    if (metricIndoorEl) metricIndoorEl.textContent = `${state.indoor.toFixed(1)}°C`;
    if (metricPowerEl) metricPowerEl.textContent = `${Math.round(powerW)} W`;
    if (metricSavingsEl) metricSavingsEl.textContent = `₺${savingsTl}`;
    if (securityTextEl) {
      securityTextEl.textContent = state.lock.locked
        ? dict.metrics.locked
        : dict.metrics.unlocked;
    }
    if (securityDotEl) {
      securityDotEl.hidden = state.lock.locked;
    }

    // 6. Device list rows, switches & hotspots
    deviceRows.forEach((row) => {
      const id = row.dataset.deviceRow as DeviceId;
      const on = isDeviceOn(id);
      row.classList.toggle('is-on', on);
      row.classList.toggle('is-selected', state.selectedDevice === id);

      const sw = switches.get(id);
      if (sw) sw.setAttribute('aria-checked', String(on));

      const st = statusEls.get(id);
      if (st) st.textContent = getDeviceStatus(id, false);
    });

    hotspotBtns.forEach((btn) => {
      const id = btn.dataset.hotspot as DeviceId;
      const on = isDeviceOn(id);
      const selected = state.selectedDevice === id;
      btn.classList.toggle('is-on', on);
      btn.classList.toggle('is-off', !on);
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', String(selected));
      btn.setAttribute(
        'aria-label',
        fmt(dict.hotspotAria, { name: dict.devices[id], status: getDeviceStatus(id, true) })
      );
    });

    detailCards.forEach((card) => {
      card.classList.toggle('is-highlighted', card.dataset.detailCard === state.selectedDevice);
    });

    // 7. Detail cards controls
    if (thermoValueEl) thermoValueEl.textContent = `${state.thermostat.target}°C`;
    if (thermoSlider) {
      thermoSlider.value = String(state.thermostat.target);
      const pct = ((state.thermostat.target - 16) / (30 - 16)) * 100;
      thermoSlider.style.setProperty('--range-pct', `${pct.toFixed(2)}%`);
      thermoSlider.setAttribute(
        'aria-valuetext',
        fmt(dict.controls.degreeValueText, { val: state.thermostat.target })
      );
    }

    acModeBtns.forEach((btn) => {
      const active = btn.dataset.acMode === state.ac.mode;
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
      btn.classList.toggle('is-active', active);
    });
    if (acTempValueEl) acTempValueEl.textContent = `${state.ac.target}°C`;
    acFanBtns.forEach((btn) => {
      const lvl = Number(btn.dataset.acFan);
      const active = lvl === state.ac.fan;
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
      btn.classList.toggle('is-filled', lvl <= state.ac.fan);
    });

    if (curtainValueEl) {
      curtainValueEl.textContent =
        dict.lang === 'tr' ? `%${state.curtain.open}` : `${state.curtain.open}%`;
    }
    if (curtainSlider) {
      curtainSlider.value = String(state.curtain.open);
      curtainSlider.style.setProperty('--range-pct', `${state.curtain.open}%`);
      curtainSlider.setAttribute(
        'aria-valuetext',
        fmt(dict.controls.percentValueText, { val: state.curtain.open })
      );
    }

    if (washerSelect) washerSelect.value = state.washer.program;
    if (washerRemainingEl) {
      washerRemainingEl.textContent = `${state.washer.remaining} ${dict.controls.washerMinUnit}`;
    }
    if (washerToggleBtn) {
      washerToggleBtn.textContent = state.washer.running
        ? dict.controls.washerStop
        : dict.controls.washerStart;
    }

    // 8. Tooltip
    updateTooltip();

    if (announce) {
      scheduleSummaryAnnouncement();
    }
  }

  // ---- Selection helper ----
  function selectDevice(id: DeviceId, scrollOnMobile = false): void {
    state.selectedDevice = id;
    state.tooltipVisible = true;
    state.tooltipUserOpened = true;
    render(false);

    if (scrollOnMobile && window.innerWidth < 768 && DETAIL_DEVICES.has(id)) {
      const card = root.querySelector<HTMLElement>(`[data-detail-card="${id}"]`);
      card?.scrollIntoView({
        behavior: isReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }

  // ---- Scenario application ----
  function applyScenario(id: ScenarioId): void {
    const preset = SCENARIO_PRESETS[id];
    if (!preset) return;
    state.mode = preset.mode;
    state.light = { ...preset.light };
    state.curtain = { ...preset.curtain };
    state.ac = { ...preset.ac };
    state.thermostat = { ...preset.thermostat };
    state.camera = { ...preset.camera };
    state.lock = { ...preset.lock };
    state.plug = { ...preset.plug };
    state.washer = { ...preset.washer };
    state.robot = { ...preset.robot };
    state.activeScenario = id;
    render(true);
  }

  // ---- Device toggle handler ----
  function toggleDevice(id: DeviceId): void {
    switch (id) {
      case 'light':
        state.light.on = !state.light.on;
        if (state.light.on && state.light.brightness <= 0) state.light.brightness = 80;
        break;
      case 'curtain':
        state.curtain.open = state.curtain.open >= 50 ? 0 : 100;
        break;
      case 'ac':
        state.ac.on = !state.ac.on;
        break;
      case 'thermostat':
        state.thermostat.on = !state.thermostat.on;
        break;
      case 'camera':
        state.camera.on = !state.camera.on;
        break;
      case 'lock':
        state.lock.locked = !state.lock.locked;
        if (!state.lock.locked) {
          showToast(dict.toasts.doorUnlocked, 'warn');
        }
        break;
      case 'plug':
        state.plug.on = !state.plug.on;
        break;
      case 'washer':
        if (state.washer.running) {
          state.washer.running = false;
        } else {
          if (state.washer.remaining <= 0) {
            state.washer.remaining = PROGRAM_MINUTES[state.washer.program];
          }
          state.washer.running = true;
        }
        break;
      case 'robot':
        state.robot.cleaning = !state.robot.cleaning;
        break;
    }
    render(true);
  }

  // ---- Radio group keyboard navigation ----
  root.querySelectorAll<HTMLElement>('[data-radio-group]').forEach((group) => {
    const radios = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
    group.addEventListener('keydown', (e) => {
      const idx = radios.indexOf(document.activeElement as HTMLButtonElement);
      if (idx === -1) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (idx + 1) % radios.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (idx - 1 + radios.length) % radios.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = radios.length - 1;
      }
      if (nextIdx >= 0) {
        e.preventDefault();
        radios[nextIdx].focus();
        radios[nextIdx].click();
      }
    });
  });

  // ---- Event Listeners ----
  scenarioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyScenario(btn.dataset.scenario as ScenarioId);
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.modeBtn as Mode;
      render(true);
    });
  });

  hotspotBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectDevice(btn.dataset.hotspot as DeviceId, true);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-select-device]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectDevice(btn.dataset.selectDevice as DeviceId, true);
    });
  });

  switches.forEach((btn, id) => {
    btn.addEventListener('click', () => {
      toggleDevice(id);
    });
  });

  // Close tooltip on Escape or click on empty scene background
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.tooltipVisible) {
      state.tooltipVisible = false;
      updateTooltip();
    }
  });

  stageEl.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (!target.closest('[data-hotspot]') && !target.closest('[data-sim-tooltip]')) {
      if (state.tooltipVisible) {
        state.tooltipVisible = false;
        updateTooltip();
      }
    }
  });

  // Thermostat controls
  thermoSlider?.addEventListener('input', () => {
    state.thermostat.on = true;
    state.thermostat.target = clamp(Number(thermoSlider.value), 16, 30);
    render(true);
  });

  root.querySelectorAll<HTMLButtonElement>('[data-thermo-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.thermoStep || 0);
      state.thermostat.on = true;
      state.thermostat.target = clamp(state.thermostat.target + delta, 16, 30);
      render(true);
    });
  });

  // AC controls
  acModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ac.on = true;
      state.ac.mode = btn.dataset.acMode as AcMode;
      render(true);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-ac-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.acStep || 0);
      state.ac.on = true;
      state.ac.target = clamp(state.ac.target + delta, 16, 30);
      render(true);
    });
  });

  acFanBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ac.on = true;
      state.ac.fan = clamp(Number(btn.dataset.acFan || 2), 1, 3) as 1 | 2 | 3;
      render(true);
    });
  });

  // Curtain controls
  curtainSlider?.addEventListener('input', () => {
    state.curtain.open = clamp(Number(curtainSlider.value), 0, 100);
    render(true);
  });

  root.querySelectorAll<HTMLButtonElement>('[data-curtain-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.curtain.open = clamp(Number(btn.dataset.curtainBtn || 0), 0, 100);
      render(true);
    });
  });

  // Washer controls
  washerSelect?.addEventListener('change', () => {
    const prog = washerSelect.value as WasherProgram;
    state.washer.program = prog;
    if (!state.washer.running) {
      state.washer.remaining = PROGRAM_MINUTES[prog];
    }
    render(true);
  });

  washerToggleBtn?.addEventListener('click', () => {
    toggleDevice('washer');
  });

  // ---- 1-second simulation tick (indoor temp, washer demo countdown, camera motion toasts) ----
  let tickCount = 0;
  let cameraSecondsOn = 0;
  let motionToastsShown = 0;

  window.setInterval(() => {
    if (!isActiveTabAndView()) return;
    tickCount += 1;

    // 1. Indoor temperature step (max 0.08°C per tick)
    let goal: number;
    if (state.ac.on && (state.ac.mode === 'cool' || state.ac.mode === 'heat')) {
      goal = state.ac.target;
    } else if (state.thermostat.on && state.indoor < state.thermostat.target) {
      goal = state.thermostat.target;
    } else {
      goal = state.mode === 'day' ? 25 : 21;
    }
    const diff = goal - state.indoor;
    if (Math.abs(diff) > 0.001) {
      const step = Math.sign(diff) * Math.min(Math.abs(diff), 0.08);
      state.indoor = Math.round((state.indoor + step) * 100) / 100;
    }

    // 2. Washer countdown (1 min every 2 s real time)
    if (state.washer.running && tickCount % 2 === 0) {
      state.washer.remaining = Math.max(0, state.washer.remaining - 1);
      if (state.washer.remaining === 0) {
        state.washer.running = false;
        showToast(dict.toasts.washerDone, 'info');
      }
    }

    // 3. Camera motion event (~every 25 s while camera on, max 3 per visit)
    if (state.camera.on && motionToastsShown < 3) {
      cameraSecondsOn += 1;
      if (cameraSecondsOn >= 25) {
        cameraSecondsOn = 0;
        motionToastsShown += 1;
        showToast(dict.toasts.motionDetected, 'info');
      }
    }

    render(false);
  }, 1000);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.robot.cleaning && !isReducedMotion) {
      startRobotLoop();
    }
  });

  // Initial sync render
  render(false);
}
