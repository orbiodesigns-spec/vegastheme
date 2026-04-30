import React from 'react';
import { ThemeConfig } from '../../lib/types';
import SharedControls from '../../components/SharedControls';
import FlagPicker from '../../components/FlagPicker';

interface ControlsProps {
    theme: ThemeConfig;
    setTheme: React.Dispatch<React.SetStateAction<ThemeConfig>>;
}

const Controls: React.FC<ControlsProps> = ({ theme, setTheme }) => {
    const handleChange = (key: keyof ThemeConfig, value: string) => {
        setTheme((prev) => ({ ...prev, [key]: value }));
    };

    return (
        <div className="space-y-6">
            <SharedControls theme={theme} setTheme={setTheme} />

            {/* Background Settings */}
            <div className="space-y-3 pt-2 border-t border-gray-100 pb-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Background Settings</h3>
                <div className="space-y-3">
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700 flex justify-between">
                            <span>Image Scale</span>
                            <span className="text-gray-500">{theme.previewBgScale ?? 1}x</span>
                        </label>
                        <input
                            type="range"
                            min="0.1"
                            max="3"
                            step="0.1"
                            value={theme.previewBgScale ?? 1}
                            onChange={(e) => handleChange('previewBgScale', e.target.value)}
                            className="w-full"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700 flex justify-between">
                            <span>Position X (Horizontal)</span>
                            <span className="text-gray-500">{theme.previewBgPositionX ?? 50}%</span>
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={theme.previewBgPositionX ?? 50}
                            onChange={(e) => handleChange('previewBgPositionX', e.target.value)}
                            className="w-full"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700 flex justify-between">
                            <span>Position Y (Vertical)</span>
                            <span className="text-gray-500">{theme.previewBgPositionY ?? 50}%</span>
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={theme.previewBgPositionY ?? 50}
                            onChange={(e) => handleChange('previewBgPositionY', e.target.value)}
                            className="w-full"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700 flex justify-between">
                            <span>Blur Effect</span>
                            <span className="text-gray-500">{theme.previewBgBlur ?? 0}px</span>
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="20"
                            step="1"
                            value={theme.previewBgBlur ?? 0}
                            onChange={(e) => handleChange('previewBgBlur', e.target.value)}
                            className="w-full"
                        />
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-2">
                <button
                    onClick={() => {
                        setTheme(prev => ({
                            ...prev,
                            // Swap Team A (Blue) with Team B (Purple)
                            bluePrimary: prev.purplePrimary,
                            blueSecondary: prev.purpleSecondary,
                            purplePrimary: prev.bluePrimary,
                            purpleSecondary: prev.blueSecondary,
                            team1Name: prev.team2Name,
                            team2Name: prev.team1Name,
                            glassPanelLeftText: prev.glassPanelRightText,
                            glassPanelRightText: prev.glassPanelLeftText,
                            team1Flag: prev.team2Flag,
                            team2Flag: prev.team1Flag,
                            team1Score: prev.team2Score,
                            team2Score: prev.team1Score,
                        }));
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all shadow-lg shadow-blue-900/20 border border-blue-500/50"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 16 4 4 4-4" /><path d="M7 20V4" /><path d="m21 8-4-4-4 4" /><path d="M17 4v16" /></svg>
                    Swap Teams
                </button>
            </div>

            {/* Blue Side */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Blue Team (Left)</h3>
                <div className="grid grid-cols-1 gap-3">
                    <FlagPicker
                        label="Team Flag"
                        selectedFlag={theme.team1Flag}
                        onSelect={(url) => handleChange('team1Flag', url)}
                    />
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">Primary Gradient</label>
                        <input
                            type="color"
                            value={theme.bluePrimary}
                            onChange={(e) => handleChange('bluePrimary', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">Secondary Gradient</label>
                        <input
                            type="color"
                            value={theme.blueSecondary}
                            onChange={(e) => handleChange('blueSecondary', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none"
                        />
                    </div>
                </div>
            </div>

            {/* Purple Side */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Purple Team (Right)</h3>
                <div className="grid grid-cols-1 gap-3">
                    <FlagPicker
                        label="Team Flag"
                        selectedFlag={theme.team2Flag}
                        onSelect={(url) => handleChange('team2Flag', url)}
                    />
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">Primary Gradient</label>
                        <input
                            type="color"
                            value={theme.purplePrimary}
                            onChange={(e) => handleChange('purplePrimary', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">Secondary Gradient</label>
                        <input
                            type="color"
                            value={theme.purpleSecondary}
                            onChange={(e) => handleChange('purpleSecondary', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none"
                        />
                    </div>
                </div>
            </div>

            {/* Strip B Granular Controls */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Strip B Segments (L to R)</h3>

                {/* Segment 1 */}
                <div className="bg-gray-50 p-2 rounded-lg space-y-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Segment 1 (Far Left)</span>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">Start</label>
                            <input type="color" value={theme.midStrip1Start} onChange={(e) => handleChange('midStrip1Start', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">End</label>
                            <input type="color" value={theme.midStrip1End} onChange={(e) => handleChange('midStrip1End', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                    </div>
                </div>

                {/* Segment 2 */}
                <div className="bg-gray-50 p-2 rounded-lg space-y-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Segment 2 (Inner Left)</span>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">Start</label>
                            <input type="color" value={theme.midStrip2Start} onChange={(e) => handleChange('midStrip2Start', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">End</label>
                            <input type="color" value={theme.midStrip2End} onChange={(e) => handleChange('midStrip2End', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                    </div>
                </div>

                {/* Segment 3 */}
                <div className="bg-gray-50 p-2 rounded-lg space-y-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Segment 3 (Middle Spacer)</span>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">Start</label>
                            <input type="color" value={theme.midStrip3Start} onChange={(e) => handleChange('midStrip3Start', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">End</label>
                            <input type="color" value={theme.midStrip3End} onChange={(e) => handleChange('midStrip3End', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                    </div>
                </div>

                {/* Segment 4 */}
                <div className="bg-gray-50 p-2 rounded-lg space-y-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Segment 4 (Right)</span>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">Start</label>
                            <input type="color" value={theme.midStrip4Start} onChange={(e) => handleChange('midStrip4Start', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">End</label>
                            <input type="color" value={theme.midStrip4End} onChange={(e) => handleChange('midStrip4End', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar Controls */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Bottom Bar (L to R)</h3>

                {/* Bottom Bar Segment 2 (Right) */}
                <div className="bg-gray-50 p-2 rounded-lg space-y-2">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Segment 2 (Right - Blue)</span>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">Start</label>
                            <input type="color" value={theme.bottomBar2Start} onChange={(e) => handleChange('bottomBar2Start', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-600 block mb-1">End</label>
                            <input type="color" value={theme.bottomBar2End} onChange={(e) => handleChange('bottomBar2End', e.target.value)} className="w-full h-6 rounded cursor-pointer border-none" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Mandala Settings */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Mandala Settings</h3>
                <div className="space-y-3">
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Opacity (0 to 1)</label>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={theme.mandalaOpacity ?? 0.2}
                            onChange={(e) => handleChange('mandalaOpacity', e.target.value)}
                            className="w-full"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Rotation Speed (Seconds)</label>
                        <input
                            type="number"
                            value={theme.mandalaSpeed ?? 10}
                            onChange={(e) => handleChange('mandalaSpeed', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded text-sm"
                        />
                        <p className="text-xs text-gray-500">Lower is faster, Higher is slower</p>
                    </div>
                </div>
            </div>

            {/* Details */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Details & Effects</h3>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">Background Color</label>
                        <input
                            type="color"
                            value={theme.backgroundColor ?? '#090f31'}
                            onChange={(e) => handleChange('backgroundColor', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Left Header Text</label>
                        <input
                            type="text"
                            value={theme.glassPanelLeftText}
                            onChange={(e) => handleChange('glassPanelLeftText', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded text-sm"
                            placeholder="e.g. PREMIER LEAGUE"
                        />
                        <input
                            type="color"
                            value={theme.glassPanelLeftColor || '#ffffff'}
                            onChange={(e) => handleChange('glassPanelLeftColor', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Right Header Text</label>
                        <input
                            type="text"
                            value={theme.glassPanelRightText}
                            onChange={(e) => handleChange('glassPanelRightText', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded text-sm"
                            placeholder="e.g. SEASON 2025"
                        />
                        <input
                            type="color"
                            value={theme.glassPanelRightColor || '#ffffff'}
                            onChange={(e) => handleChange('glassPanelRightColor', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">Ring Color</label>
                        <input
                            type="color"
                            value={theme.ringColor}
                            onChange={(e) => handleChange('ringColor', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">Header Shine Color</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={theme.shineColor === 'rgba(255, 255, 255, 0.6)' ? '#ffffff' : theme.shineColor}
                                onChange={(e) => handleChange('shineColor', e.target.value)}
                                className="w-8 h-8 rounded cursor-pointer border-none"
                            />
                        </div>
                    </div>
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">Box Sweep Color</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={theme.boxSweepColor === 'rgba(255, 255, 255, 0.2)' ? '#ffffff' : theme.boxSweepColor}
                                onChange={(e) => handleChange('boxSweepColor', e.target.value)}
                                className="w-8 h-8 rounded cursor-pointer border-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default Controls;
