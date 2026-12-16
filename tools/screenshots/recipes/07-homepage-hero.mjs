import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DOC_ROOT, TMP_DIR, gotoOrbeon, recommendMarkdown } from '../lib/capture.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COMPOSE_HERO_PY = path.resolve(__dirname, '../lib/compose-hero.py');

const BUILDING_PERMIT_FB = '/fr/orbeon/builder/edit/73dfe9ffc8fe0356846ab6a7d1a400b99812fd72';
const BUILDING_PERMIT_DATA = '/fr/orbeon-demos/building-permit/edit/688d97207a67a9c92dfea13e8311733a70b8da7b';

export const shots = [
  {
    id: 'doc-homepage-hero',
    group: 'homepage',
    output: 'images/orbeon-forms-hero.webp',
    async run({ page, baseUrl, output, scale, keepPng }) {
      fs.mkdirSync(TMP_DIR, { recursive: true });
      const backPng = path.join(TMP_DIR, 'hero-back-fb.png');
      const midPng = path.join(TMP_DIR, 'hero-mid-fr-dark.png');
      const frontPng = path.join(TMP_DIR, 'hero-front-fr-mobile.png');

      // 1. Back layer: Form Builder (Light mode, unselected cell for ultra-clean canvas)
      await gotoOrbeon(page, baseUrl, BUILDING_PERMIT_FB, {
        scheme: 'light',
        viewport: { width: 1440, height: 900 },
        extraWaitMs: 1200,
      });
      await page.screenshot({ path: backPng, fullPage: false, animations: 'disabled' });

      // 2. Middle layer: Form Runner Detail (Dark mode, pre-filled sample data)
      await gotoOrbeon(page, baseUrl, BUILDING_PERMIT_DATA, {
        scheme: 'dark',
        viewport: { width: 1280, height: 820 },
        extraWaitMs: 900,
      });
      await page.screenshot({ path: midPng, fullPage: false, animations: 'disabled' });

      // 3. Front layer: Form Runner Detail (Mobile Light mode, pre-filled sample data)
      await gotoOrbeon(page, baseUrl, BUILDING_PERMIT_DATA, {
        scheme: 'light',
        viewport: { width: 390, height: 780 },
        extraWaitMs: 900,
      });
      await page.screenshot({ path: frontPng, fullPage: false, animations: 'disabled' });

      const absOut = path.resolve(DOC_ROOT, output);
      const raw = execFileSync(
        'python3',
        [
          COMPOSE_HERO_PY,
          '--back', backPng,
          '--mid', midPng,
          '--front', frontPng,
          '--output', absOut,
        ],
        { encoding: 'utf8' },
      );
      const info = JSON.parse(raw.trim());

      if (!keepPng) {
        for (const f of [backPng, midPng, frontPng]) {
          if (fs.existsSync(f)) fs.unlinkSync(f);
        }
      }

      return {
        outRelPath: output,
        absOut,
        width: info.width,
        height: info.height,
        scale,
        recommendedMarkdown: recommendMarkdown(output, info.width, scale),
      };
    },
  },
];
