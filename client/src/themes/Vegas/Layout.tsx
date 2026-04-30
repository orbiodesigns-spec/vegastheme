import React from 'react';
import { ThemeConfig } from '../../lib/types';
import styles from './Layout.module.css';

// Import GIF assets (place your GIF files in ./assets/ folder)
import batsman1Gif from './assets/bating.gif';
import batsman2Gif from './assets/bating.gif';
import bowlerGif from './assets/bowling.gif';

interface Props {
    theme: ThemeConfig;
}

const Layout: React.FC<Props> = ({ theme }) => {
    const blueGradient = {
        background: `linear-gradient(180deg, ${theme.bluePrimary} 0%, ${theme.blueSecondary} 100%)`,
    };
    const purpleGradient = {
        background: `linear-gradient(180deg, ${theme.purplePrimary} 0%, ${theme.purpleSecondary} 100%)`,
    };

    const blueGradientHorizontal = {
        background: `linear-gradient(90deg, ${theme.bluePrimary} 0%, ${theme.blueSecondary} 100%)`,
    };
    const purpleGradientHorizontal = {
        background: `linear-gradient(90deg, ${theme.purplePrimary} 0%, ${theme.purpleSecondary} 100%)`,
    };

    return (
        <div className={styles.container}>
            {/* Animation Styles are now in the CSS Module */}

            {/* --- BACKGROUND / BASE --- */}
            <div
                className={styles.scoreSidebar}
                style={{ background: 'linear-gradient(180deg, #f97316 0%, #ea580c 100%)' }}
            >
                <div className={styles.scoreTextContainer}>
                    {'SCORE'.split('').map((char, i) => (
                        <span key={i} className={styles.scoreChar}>{char}</span>
                    ))}
                </div>
            </div>

            {/* --- TOP HEADER SECTION --- */}
            <div className={styles.headerLeft}>
                <div
                    className={styles.headerInnerLeft}
                    style={blueGradient}
                >
                    <div className={styles.shineContainer}>
                        <div
                            className={`${styles.shineBar} ${styles.animateShine}`}
                            style={{
                                background: `linear-gradient(90deg, transparent, ${theme.shineColor}, transparent)`,
                                transform: 'skewX(-20deg)'
                            }}
                        />
                    </div>
                    <div className={styles.glassPanelLeft}>{theme.glassPanelLeftText}</div>
                </div>
            </div>

            <div className={styles.headerRight}>
                <div
                    className={styles.headerInnerRight}
                    style={purpleGradient}
                >
                    <div className={styles.shineContainer}>
                        <div
                            className={`${styles.shineBar} ${styles.animateShine}`}
                            style={{
                                background: `linear-gradient(90deg, transparent, ${theme.shineColor}, transparent)`,
                                transform: 'skewX(-20deg)',
                                animationDelay: '2s'
                            }}
                        />
                    </div>
                    <div className={styles.glassPanelRight}>{theme.glassPanelRightText}</div>
                </div>
            </div>

            {/* --- CIRCLES --- */}
            <div className={`${styles.circleContainer} ${styles.circleLeft}`}>
                {/* Pulsing Glow Ring */}
                <div className={styles.glowRing} style={{ boxShadow: `0 0 25px ${theme.ringColor}, 0 0 50px ${theme.ringColor}40, inset 0 0 25px ${theme.ringColor}30` }}></div>
                <div className={styles.circleBorder} style={{ borderColor: theme.ringColor }}></div>
                <div className={styles.circleInner}>
                    {theme.team1Flag && <img src={theme.team1Flag} alt="Team 1" className={styles.flagImage} />}
                </div>
                {/* Layer 1: Outer arc segments rotating */}
                <svg className={`${styles.ringSvg} ${styles.animateRingSlow}`} viewBox="0 0 120 120">
                    <defs>
                        <linearGradient id="vegasGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={theme.ringColor} stopOpacity="1" />
                            <stop offset="100%" stopColor={theme.ringColor} stopOpacity="0.1" />
                        </linearGradient>
                    </defs>
                    <circle cx="60" cy="60" r="55" fill="none" stroke="url(#vegasGrad1)" strokeWidth="2.5" strokeDasharray="40 30 20 30" strokeLinecap="round" />
                </svg>
                {/* Layer 2: Inner counter-rotating dotted ring */}
                <svg className={`${styles.ringSvg} ${styles.animateRingFast}`} viewBox="0 0 120 120" style={{ animationDirection: 'reverse' }}>
                    <circle cx="60" cy="60" r="50" fill="none" stroke={theme.ringColor} strokeWidth="1.5" strokeDasharray="3 12" strokeOpacity="0.6" />
                </svg>
                {/* Layer 3: Marquee chase dots */}
                <svg className={`${styles.ringSvg} ${styles.animateMarquee}`} viewBox="0 0 120 120">
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
                        const r = 56;
                        const cx = 60 + r * Math.cos((angle * Math.PI) / 180);
                        const cy = 60 + r * Math.sin((angle * Math.PI) / 180);
                        return <circle key={i} cx={cx} cy={cy} r="2" fill={theme.ringColor} opacity={1 - i * 0.1} className={styles.marqueeDot} style={{ animationDelay: `${i * 0.12}s` }} />;
                    })}
                </svg>
                {/* Layer 4: Diamond accents at cardinal points */}
                <svg className={`${styles.ringSvg} ${styles.animateDiamonds}`} viewBox="0 0 120 120">
                    {[0, 90, 180, 270].map((angle, i) => {
                        const r = 56;
                        const cx = 60 + r * Math.cos((angle * Math.PI) / 180);
                        const cy = 60 + r * Math.sin((angle * Math.PI) / 180);
                        return (
                            <g key={i} transform={`translate(${cx}, ${cy}) rotate(45)`}>
                                <rect x="-3.5" y="-3.5" width="7" height="7" fill={theme.ringColor} className={styles.diamondPulse} style={{ animationDelay: `${i * 0.4}s` }} />
                            </g>
                        );
                    })}
                </svg>
            </div>

            <div className={`${styles.circleContainer} ${styles.circleRight}`}>
                {/* Pulsing Glow Ring */}
                <div className={styles.glowRing} style={{ boxShadow: `0 0 25px ${theme.ringColor}, 0 0 50px ${theme.ringColor}40, inset 0 0 25px ${theme.ringColor}30` }}></div>
                <div className={styles.circleBorder} style={{ borderColor: theme.ringColor }}></div>
                <div className={styles.circleInner}>
                    {theme.team2Flag && <img src={theme.team2Flag} alt="Team 2" className={styles.flagImage} />}
                </div>
                {/* Layer 1: Outer arc segments rotating (reversed) */}
                <svg className={`${styles.ringSvg} ${styles.animateRingSlow}`} viewBox="0 0 120 120" style={{ animationDirection: 'reverse' }}>
                    <defs>
                        <linearGradient id="vegasGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={theme.ringColor} stopOpacity="1" />
                            <stop offset="100%" stopColor={theme.ringColor} stopOpacity="0.1" />
                        </linearGradient>
                    </defs>
                    <circle cx="60" cy="60" r="55" fill="none" stroke="url(#vegasGrad2)" strokeWidth="2.5" strokeDasharray="40 30 20 30" strokeLinecap="round" />
                </svg>
                {/* Layer 2: Inner counter-rotating dotted ring */}
                <svg className={`${styles.ringSvg} ${styles.animateRingFast}`} viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke={theme.ringColor} strokeWidth="1.5" strokeDasharray="3 12" strokeOpacity="0.6" />
                </svg>
                {/* Layer 3: Marquee chase dots (reversed) */}
                <svg className={`${styles.ringSvg} ${styles.animateMarquee}`} viewBox="0 0 120 120" style={{ animationDirection: 'reverse' }}>
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
                        const r = 56;
                        const cx = 60 + r * Math.cos((angle * Math.PI) / 180);
                        const cy = 60 + r * Math.sin((angle * Math.PI) / 180);
                        return <circle key={i} cx={cx} cy={cy} r="2" fill={theme.ringColor} opacity={1 - i * 0.1} className={styles.marqueeDot} style={{ animationDelay: `${i * 0.12}s` }} />;
                    })}
                </svg>
                {/* Layer 4: Diamond accents at cardinal points (reversed) */}
                <svg className={`${styles.ringSvg} ${styles.animateDiamonds}`} viewBox="0 0 120 120" style={{ animationDirection: 'reverse' }}>
                    {[0, 90, 180, 270].map((angle, i) => {
                        const r = 56;
                        const cx = 60 + r * Math.cos((angle * Math.PI) / 180);
                        const cy = 60 + r * Math.sin((angle * Math.PI) / 180);
                        return (
                            <g key={i} transform={`translate(${cx}, ${cy}) rotate(45)`}>
                                <rect x="-3.5" y="-3.5" width="7" height="7" fill={theme.ringColor} className={styles.diamondPulse} style={{ animationDelay: `${i * 0.4}s` }} />
                            </g>
                        );
                    })}
                </svg>
            </div>
            {/* --- MIDDLE A STRIP DECORATION --- */}
            <div className={styles.middleStripTop}>
                <div className={styles.stripSegment} style={{ flex: 1, ...blueGradientHorizontal }}></div>
                <div className={styles.stripSegment} style={{ flex: 1, marginLeft: '4px', ...purpleGradientHorizontal }}></div>
            </div>

            {/* --- MIDDLE B STRIP DECORATION --- */}
            <div className={styles.middleStrip}>
                <div className={styles.stripSegment} style={{ width: '300px', background: `linear-gradient(90deg, ${theme.midStrip1Start} 0%, ${theme.midStrip1End} 100%)` }}></div>
                <div className={styles.stripSegment} style={{ width: '300px', marginLeft: '4px', background: `linear-gradient(90deg, ${theme.midStrip2Start} 0%, ${theme.midStrip2End} 100%)` }}></div>
                <div className={styles.stripSpacer} style={{ background: `linear-gradient(90deg, ${theme.midStrip3Start} 0%, ${theme.midStrip3End} 100%)`, borderTop: '2px solid rgba(255,255,255,0.1)' }}></div>
                <div className={styles.stripSegment} style={{ flex: 1, marginLeft: '4px', background: `linear-gradient(90deg, ${theme.midStrip4Start} 0%, ${theme.midStrip4End} 100%)` }}></div>
            </div>

            {/* --- MAIN GREEN SCREEN AREA --- */}
            <div className={styles.chromaArea}>
                {theme.chromaKeyImage ? (
                    <img
                        src={theme.chromaKeyImage}
                        alt="Preview Background"
                        className={styles.chromaImage}
                        style={{
                            transform: `scale(${theme.previewBgScale ?? 1})`,
                            objectPosition: `${theme.previewBgPositionX ?? 50}% ${theme.previewBgPositionY ?? 50}%`,
                            filter: `blur(${theme.previewBgBlur ?? 0}px)`
                        }}
                    />
                ) : (
                    <div className={styles.chromaPlaceholder}>
                        Chroma Key
                    </div>
                )}
            </div>

            {/* --- LOWER THIRDS --- */}
            <div className={styles.lowerThirdsContainer}>
                {/* Batsman 1 */}
                <div className={styles.lowerThirdGroup}>
                    <div className={styles.lowerThirdLabel} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
                        <img src={batsman1Gif} alt="Batsman 1" style={{ width: '50px', height: '50px', marginRight: '8px', borderRadius: '4px', objectFit: 'cover' }} />
                        <span className={styles.lowerThirdLabelText}>BATSMAN</span>
                    </div>
                    <div className={styles.lowerThirdBox}>
                        <div className={styles.lowerThirdContent} style={blueGradient}>
                            <div className={styles.lowerThirdOverlay}></div>
                            <div className={styles.shineContainer}>
                                <div className={`${styles.shineBar} ${styles.animateShine}`} style={{ background: `linear-gradient(90deg, transparent, ${theme.boxSweepColor}, transparent)`, transform: 'skewX(-20deg)', animationDelay: '0.2s' }} />
                            </div>
                        </div>
                        <div className={styles.lowerThirdFooter}></div>
                    </div>
                </div>

                {/* Batsman 2 */}
                <div className={styles.lowerThirdGroup}>
                    <div className={styles.lowerThirdLabel} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
                        <img src={batsman2Gif} alt="Batsman 2" style={{ width: '50px', height: '50px', marginRight: '8px', borderRadius: '4px', objectFit: 'cover' }} />
                        <span className={styles.lowerThirdLabelText}>BATSMAN</span>
                    </div>
                    <div className={styles.lowerThirdBox}>
                        <div className={styles.lowerThirdContent} style={blueGradient}>
                            <div className={styles.lowerThirdOverlay}></div>
                            <div className={styles.shineContainer}>
                                <div className={`${styles.shineBar} ${styles.animateShine}`} style={{ background: `linear-gradient(90deg, transparent, ${theme.boxSweepColor}, transparent)`, transform: 'skewX(-20deg)', animationDelay: '0.4s' }} />
                            </div>
                        </div>
                        <div className={styles.lowerThirdFooter}>
                        </div>
                    </div>
                </div>

                {/* Bowler */}
                <div className={styles.lowerThirdGroup}>
                    <div className={styles.lowerThirdLabel} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
                        <img src={bowlerGif} alt="Bowler" style={{ width: '50px', height: '50px', marginRight: '8px', borderRadius: '4px', objectFit: 'cover' }} />
                        <span className={styles.lowerThirdLabelText}>BOWLER</span>
                    </div>
                    <div className={styles.lowerThirdBox}>
                        <div className={styles.lowerThirdContent} style={purpleGradient}>
                            <div className={styles.lowerThirdOverlay}></div>
                            <div className={styles.shineContainer}>
                                <div className={`${styles.shineBar} ${styles.animateShine}`} style={{ background: `linear-gradient(90deg, transparent, ${theme.boxSweepColor}, transparent)`, transform: 'skewX(-20deg)', animationDelay: '0.6s' }} />
                            </div>
                        </div>
                        <div className={styles.lowerThirdFooter}>
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.bottomBar}>
                <div className={styles.bottomBarGradient} style={{ background: `linear-gradient(to right, ${theme.bottomBar1Start}, ${theme.bottomBar1End})` }}></div>
                <div className={styles.bottomBarBlue} style={{ background: `linear-gradient(to right, ${theme.bottomBar2Start}, ${theme.bottomBar2End})` }}></div>
            </div>
            <div className={styles.bottomDivider}></div>
        </div>
    );
};

export default Layout;
