import { getManifestById } from './manifest.js';
import {
  escapeSvgText,
  renderDimensionLine,
  renderHitTarget,
  renderPillLabel,
  renderRolmaat,
  renderWaterpas,
} from './svg-workshop.js';

const registry = new Map();

export function registerGameModule(gameId, gameModule) {
  const key = String(gameId ?? '').trim().toLowerCase();
  if (!key) {
    throw new TypeError('registerGameModule requires a non-empty gameId');
  }
  if (!gameModule || typeof gameModule !== 'object') {
    throw new TypeError(`Invalid gameModule for "${key}": expected object`);
  }
  if (typeof gameModule.GAME_ID !== 'string' || !gameModule.GAME_ID.trim()) {
    throw new TypeError(`Invalid gameModule for "${key}": missing GAME_ID string`);
  }
  if (!Array.isArray(gameModule.STEPS) || gameModule.STEPS.length < 5) {
    throw new TypeError(`Invalid gameModule for "${key}": STEPS must have at least 5 items`);
  }
  if (typeof gameModule.createGame !== 'function') {
    throw new TypeError(`Invalid gameModule for "${key}": missing createGame(engine) function`);
  }
  registry.set(key, gameModule);
  return gameModule;
}

export function hasGameModule(gameId) {
  const key = String(gameId ?? '').trim().toLowerCase();
  return registry.has(key);
}

export function getRegisteredGameIds() {
  return [...registry.keys()];
}

export function clearRegistry() {
  registry.clear();
}

export function createPreviewGameModule(manifestItem) {
  if (!manifestItem || !manifestItem.id) {
    throw new Error('createPreviewGameModule requires a valid manifestItem');
  }

  const norms = Array.isArray(manifestItem.norms) ? manifestItem.norms : [];

  const STEPS = [
    {
      id: 'tekening',
      label: 'Werktekening & opdracht controleren',
      shortLabel: 'Werktekening',
      norm: manifestItem.code,
      okTitle: 'Werktekening gecontroleerd',
      okBody: `Je hebt de werktekening en eisen voor ${manifestItem.code} (${manifestItem.title}) op hoofdlijnen gecontroleerd.`,
      cue: 'playMeasure',
    },
    {
      id: 'veiligheid',
      label: 'Veiligheid & normen verifiëren',
      shortLabel: 'Veiligheid',
      norm: norms[0] || 'Arbo / VCA',
      okTitle: 'Veiligheid en normen op orde',
      okBody: `Alle veiligheidseisen volgens ${norms[0] || 'Arbo / VCA'} zijn geverifieerd vóór de start van het werk.`,
      cue: 'playStep',
    },
    {
      id: 'materiaal',
      label: 'Materiaal & gereedschap klaarzetten',
      shortLabel: 'Materiaal',
      norm: manifestItem.level,
      okTitle: 'Werkbank ingericht',
      okBody: 'Gekeurd gereedschap, meetmiddelen en bouwmaterialen liggen overzichtelijk op de werkbank.',
      cue: 'playWood',
    },
    {
      id: 'uitvoering',
      label: 'Kernhandeling werkproces uitvoeren',
      shortLabel: 'Uitvoering',
      norm: norms[1] || 'Vakmanschap',
      okTitle: 'Kernhandeling vakbekwaam uitgevoerd',
      okBody: `De kernhandeling voor ${manifestItem.code} is volgens de geldende norm (${norms[1] || 'KD 2022'}) uitgevoerd.`,
      cue: 'playSaw',
    },
    {
      id: 'eindcheck',
      label: 'Maat- en eindcontrole afronden',
      shortLabel: 'Eindcontrole',
      norm: norms[2] || 'KD 2022',
      okTitle: 'Eindcontrole afgerond',
      okBody: 'Maatvoering, waterpasstand en kwaliteit zijn gecontroleerd en goedgekeurd.',
      cue: 'playLevel',
    },
  ];

  function createGame(engine) {
    let stageEl = null;
    let controlsEl = null;
    let currentIndex = 0;

    function handleStationAction(index) {
      if (engine.isCompleted()) return;
      const step = STEPS[index];
      if (!step) return;

      if (engine.isStepDone(step.id)) {
        engine.setInfo(
          `${step.shortLabel} al afgerond`,
          `Ga verder met stap ${currentIndex + 1}: ${STEPS[currentIndex]?.label || ''}.`,
          step.norm,
        );
        return;
      }

      if (index !== currentIndex) {
        const expected = STEPS[currentIndex];
        engine.recordMistake(
          'Onjuiste werkvolgorde',
          `Je kunt "${step.label}" pas uitvoeren nadat stap ${currentIndex + 1} ("${expected.label}") is afgerond. Volg altijd de vaste voorbereidings- en veiligheidsvolgorde.`,
          expected.norm,
        );
        return;
      }

      currentIndex += 1;
      const cueFn = engine.audio && engine.audio[step.cue];
      if (typeof cueFn === 'function') {
        cueFn();
      }
      engine.completeStep(step.id, step.okTitle, step.okBody, step.norm);
      render();
    }

    function render() {
      if (!stageEl || !controlsEl) return;

      const doneCount = STEPS.filter((s) => engine.isStepDone(s.id)).length;
      const remainingTilt = Number(Math.max(0, (STEPS.length - doneCount) * 0.5).toFixed(1));
      const readingMm = 1200 + doneCount * 240;

      engine.setSubStatus(
        doneCount === STEPS.length
          ? 'Alle werkbankstappen gecontroleerd'
          : `Stap ${doneCount + 1} van ${STEPS.length} actief`,
      );

      const stationPositions = [36, 208, 380, 552, 724];
      const stationsMarkup = STEPS.map((step, index) => {
        const x = stationPositions[index];
        const y = 378;
        const w = 154;
        const h = 128;
        const isDone = engine.isStepDone(step.id);
        const isActive = !isDone && index === currentIndex;
        const cardFill = isDone ? '#DCFCE7' : isActive ? '#FFFFFF' : '#F8FAFC';
        const cardStroke = isDone ? '#15803D' : isActive ? '#ED1A3B' : '#CBD2DC';
        const badgeFill = isDone ? '#15803D' : isActive ? '#ED1A3B' : '#57534E';
        const statusLabel = isDone ? 'Gereed' : isActive ? 'Nu doen' : 'Volgt';
        const statusFill = isDone ? '#166534' : isActive ? '#C81430' : '#57534E';

        const content =
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${cardFill}" stroke="${cardStroke}" stroke-width="${isActive ? 2.2 : 1.4}" filter="url(#wp-shadow-sm)"/>` +
          `<circle cx="${x + 24}" cy="${y + 26}" r="13" fill="${badgeFill}"/>` +
          `<text x="${x + 24}" y="${y + 26}" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${isDone ? '✓' : index + 1}</text>` +
          `<text x="${x + 138}" y="${y + 26}" text-anchor="end" dominant-baseline="central" fill="${statusFill}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${statusLabel}</text>` +
          `<text x="${x + 77}" y="${y + 66}" text-anchor="middle" dominant-baseline="central" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">${escapeSvgText(step.shortLabel)}</text>` +
          renderPillLabel({
            x: x + 77,
            y: y + 102,
            text: step.norm,
            tone: isDone ? 'ok' : isActive ? 'red' : 'light',
            fontSize: 10.5,
            maxWidth: 136,
          });

        return renderHitTarget({
          id: `wp-station-${step.id}`,
          x,
          y,
          width: w,
          height: h,
          label: `Stap ${index + 1}: ${step.label}`,
          active: isActive,
          done: isDone,
          content,
          dataAttrs: { 'station-index': String(index), 'step-id': step.id },
        });
      }).join('');

      const shortTitle =
        manifestItem.title.length > 44
          ? `${manifestItem.title.slice(0, 43)}…`
          : manifestItem.title;

      const rawNormsLine = `Normen: ${norms.join(' · ') || 'KD Timmeren 2022'}`;
      const normsDisplay =
        rawNormsLine.length > 48 ? `${rawNormsLine.slice(0, 47).trimEnd()}…` : rawNormsLine;

      stageEl.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Interactieve werkbank voor ${escapeSvgText(manifestItem.code)} ${escapeSvgText(manifestItem.title)}">
          ${engine.svgDefs}
          <rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)"/>

          <!-- Top Header Badges -->
          ${renderPillLabel({
            x: 36,
            y: 36,
            text: `${manifestItem.code} · Werkbank`,
            tone: 'dark',
            anchor: 'start',
            fontSize: 12.5,
            maxWidth: 260,
          })}
          ${renderPillLabel({
            x: 884,
            y: 36,
            text: `${manifestItem.level} · ${doneCount}/${STEPS.length} gereed`,
            tone: doneCount === STEPS.length ? 'ok' : 'info',
            anchor: 'end',
            fontSize: 12,
            maxWidth: 240,
          })}

          <!-- Architectural Blueprint Sheet -->
          <g filter="url(#wp-shadow-sm)">
            <rect x="36" y="74" width="424" height="174" rx="12" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.4"/>
            <rect x="36" y="74" width="424" height="32" rx="12" fill="#1B1918"/>
            <rect x="36" y="94" width="424" height="12" fill="#1B1918"/>
            <text x="54" y="92" dominant-baseline="central" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">WERKTEKENING · ${escapeSvgText(manifestItem.code)}</text>
            <text x="54" y="132" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">${escapeSvgText(shortTitle)}</text>
            <line x1="54" y1="150" x2="442" y2="150" stroke="#E2E5EA" stroke-width="1"/>
            <text x="54" y="174" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="600">Kerntaak: ${escapeSvgText(manifestItem.kerntaak)} · ${escapeSvgText(manifestItem.level)}</text>
            <text x="54" y="200" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">${escapeSvgText(normsDisplay)}</text>
            <text x="54" y="226" fill="#1E40AF" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">Klik de 5 stations op volgorde aan (1 t/m 5).</text>
          </g>

          <!-- Precision Carpentry Instruments -->
          ${renderRolmaat({
            x: 500,
            y: 102,
            lengthPx: 140 + doneCount * 24,
            readingMm,
            maxPx: 290,
            showBadge: true,
          })}
          ${renderWaterpas({
            x: 520,
            y: 176,
            width: 280,
            tiltDeg: remainingTilt,
            toleranceDeg: 0.5,
            label: 'Werkbank',
          })}

          <!-- Vuren Timber Workbench Top -->
          <g filter="url(#wp-shadow-sm)">
            <rect x="36" y="276" width="848" height="38" rx="6" fill="url(#wp-wood-vuren)" stroke="#9A6B2F" stroke-width="1.5"/>
            <rect x="36" y="308" width="848" height="6" rx="2" fill="#B37E3C" opacity="0.45"/>
          </g>

          ${renderDimensionLine({
            x1: 36,
            y1: 342,
            x2: 884,
            y2: 342,
            label: 'Werkbanklengte 2400 mm',
            offset: 0,
            tone: 'light',
          })}

          <!-- 5 Interactive Workbench Stations -->
          ${stationsMarkup}
        </svg>
      `;

      const targets = stageEl.querySelectorAll('[data-station-index]');
      targets.forEach((el) => {
        const idx = Number(el.getAttribute('data-station-index'));
        el.addEventListener('click', () => handleStationAction(idx));
      });

      controlsEl.innerHTML = `
        <div class="wp-tool-grid" role="group" aria-label="Werkbankstappen">
          ${STEPS.map((step, index) => {
            const isDone = engine.isStepDone(step.id);
            const isSelected = !isDone && index === currentIndex;
            return `<button type="button" class="wp-tool-btn${isDone ? ' is-done' : ''}${isSelected ? ' is-selected' : ''}" data-preview-step="${index}">${isDone ? '✓' : `${index + 1}.`} ${escapeSvgText(step.shortLabel)}</button>`;
          }).join('')}
        </div>
      `;

      const buttons = controlsEl.querySelectorAll('[data-preview-step]');
      buttons.forEach((btn) => {
        const idx = Number(btn.getAttribute('data-preview-step'));
        btn.addEventListener('click', () => handleStationAction(idx));
      });
    }

    return {
      mount(nextStageEl, nextControlsEl) {
        stageEl = nextStageEl;
        controlsEl = nextControlsEl;
        render();
      },
      reset() {
        currentIndex = 0;
        render();
      },
      getState() {
        return {
          currentIndex,
          doneCount: STEPS.filter((s) => engine.isStepDone(s.id)).length,
        };
      },
    };
  }

  return {
    GAME_ID: manifestItem.id,
    STEPS,
    createGame,
  };
}

export function getGameModule(gameId) {
  const key = String(gameId ?? '').trim().toLowerCase();
  if (registry.has(key)) {
    return registry.get(key);
  }
  const item = getManifestById(key);
  if (!item) {
    throw new Error(`Unknown gameId: ${gameId}`);
  }
  return createPreviewGameModule(item);
}
