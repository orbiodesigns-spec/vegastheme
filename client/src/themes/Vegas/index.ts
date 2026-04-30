import Layout from './Layout';
import Controls from './Controls';
import { ThemeModule } from '../types';

import { DEFAULT_THEME } from '../../lib/types';

import thumbnail from './assets/thumbnail.png';

const VEGAS_DEFAULT_THEME = {
    ...DEFAULT_THEME,
    // Gold (Replaces Blue)
    bluePrimary: '#b8860b',    // Dark Goldenrod
    blueSecondary: '#8b6914',  // Deep Gold

    // Crimson Red (Replaces Purple)
    purplePrimary: '#dc143c',  // Crimson
    purpleSecondary: '#8b0000', // Dark Red

    ringColor: '#ffd700',       // Gold ring
    innerBarColor: '#ffd700',
    accentColor: '#ffd700',     // Gold accent
    shineColor: 'rgba(255, 215, 0, 0.5)',
    boxSweepColor: 'rgba(255, 215, 0, 0.15)',

    backgroundColor: '#0a0a0a',

    // Header Texts
    glassPanelLeftText: 'VEGAS LEAGUE',
    glassPanelRightText: 'SEASON 2025',
    glassPanelLeftColor: 'rgba(255, 215, 0, 0.85)',
    glassPanelRightColor: 'rgba(255, 215, 0, 0.85)',

    // Match Midstrips to new palette
    midStrip1Start: '#b8860b',
    midStrip1End: '#8b6914',
    midStrip2Start: '#dc143c',
    midStrip2End: '#8b0000',
    midStrip3Start: '#1a1a1a',
    midStrip3End: '#0a0a0a',
    midStrip4Start: '#dc143c',
    midStrip4End: '#8b0000',

    // Bottom Bar
    bottomBar1Start: '#b8860b',
    bottomBar1End: '#ffd700',
    bottomBar2Start: '#1a1a1a',
    bottomBar2End: '#0a0a0a',

    mandalaOpacity: 0.15,
    mandalaSpeed: 12,
};

const Vegas: ThemeModule = {
    id: 'vegas',
    name: 'Vegas',
    thumbnail,
    Layout,
    Controls,
    defaultConfig: VEGAS_DEFAULT_THEME
};

export default Vegas;
