"use strict";

/* ==========================================================================
   Wave Beats Lab

   Wave 1:  y1(x, t) = sin(2π (f1·t − f1·x / v))
   Wave 2:  y2(x, t) = sin(2π (f2·t − f2·x / v))

   At x = 0 their sum is
       y1 + y2 = 2 · sin(2π · f_avg · t) · cos(π · (f1 − f2) · t)
   so the loudness swells and fades |f1 − f2| times per second (the beats).
   The factor 2·|cos(π·(f1 − f2)·t)| is the "envelope" drawn as a dashed line.
   ========================================================================== */


/* ---------- Settings ---------- */

const TWO_PI = 2 * Math.PI;

const FREQ_MIN = 0.1;               // Hz, lowest value on the frequency slider
const FREQ_MAX = 2000;              // Hz, highest value on the frequency slider

const WAVELENGTHS_SHOWN = 4;        // how many wavelengths each y-x graph shows
const SUM_GRAPH_SECONDS = 1;        // time span of the beats graph
const MAX_DRAWN_CYCLES = 150;       // above this, draw a shaded band instead of the wiggles
const MARKER_SWEEP_SECONDS = 8;     // time for the dot to cross the beats graph

const DIRECT_SOUND_MIN_HZ = 50;     // at or above this, play the real frequencies
const FALLBACK_SOUND_CENTER_HZ = 440; // below that, shift both tones up around this pitch
const SOUND_MIN_HZ = 20;
const SOUND_MAX_HZ = 8000;
const SOUND_VOLUME = 0.25;


/* ---------- State ---------- */

const state = {
    freq1: 5,           // Hz
    freq2: 6,           // Hz
    speed: 10,          // m/s
    waveTime: 0,        // drives the moving y-x graphs (slowed down for high frequencies)
    realTime: 0,        // drives the dot on the beats graph
    animating: true,
};


/* ---------- Small helpers ---------- */

const byId = (id) => document.getElementById(id);

/** Round to a number of decimal places, e.g. round(1.2345, 2) -> 1.23 */
function round(value, decimals) {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
}

/** Keep 3 significant digits, e.g. 0.0050001 -> "0.005" */
function niceNumber(value) {
    return parseFloat(value.toPrecision(3)).toString();
}

/** Read a CSS custom property such as "--wave1" from the page. */
function cssColor(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/* The frequency sliders are logarithmic: position 0..1000 maps to 0.1..2000 Hz. */
const SLIDER_STEPS = 1000;
const LOG_RANGE = Math.log(FREQ_MAX / FREQ_MIN);

function frequencyToSliderPosition(freq) {
    return Math.round(SLIDER_STEPS * Math.log(freq / FREQ_MIN) / LOG_RANGE);
}

function sliderPositionToFrequency(position) {
    const freq = FREQ_MIN * Math.exp(LOG_RANGE * position / SLIDER_STEPS);
    return parseFloat(freq.toPrecision(3));
}


/* ---------- Wave math ---------- */

/** Height of a wave at position x (m) and time t (s). */
function waveHeight(freq, x, t) {
    return Math.sin(TWO_PI * (freq * t - x * freq / state.speed));
}

/** Sum of both waves at x = 0. */
function sumHeight(t) {
    return Math.sin(TWO_PI * state.freq1 * t) + Math.sin(TWO_PI * state.freq2 * t);
}

/** Beat envelope: the slowly changing size of the summed wave. */
function envelopeHeight(t) {
    return 2 * Math.abs(Math.cos(Math.PI * (state.freq1 - state.freq2) * t));
}


/* ==========================================================================
   Controls (number box + slider for each value)
   ========================================================================== */

/**
 * Keeps a number box, a slider and one value in `state` in sync.
 * With logScale, the slider position is converted to a frequency.
 */
function linkControl({ stateKey, numberId, sliderId, logScale = false }) {
    const numberInput = byId(numberId);
    const slider = byId(sliderId);

    function setValue(rawValue) {
        let value = parseFloat(rawValue);
        if (Number.isNaN(value)) return;

        value = Math.min(parseFloat(numberInput.max), Math.max(parseFloat(numberInput.min), value));
        state[stateKey] = value;

        // Don't overwrite what the person is typing
        if (document.activeElement !== numberInput) numberInput.value = value;
        slider.value = logScale ? frequencyToSliderPosition(value) : value;

        updateInfoText();
        updateSound();
    }

    numberInput.addEventListener("input", () => setValue(numberInput.value));
    numberInput.addEventListener("change", () => { numberInput.value = state[stateKey]; });

    slider.addEventListener("input", () => {
        const value = logScale ? sliderPositionToFrequency(slider.value) : parseFloat(slider.value);
        numberInput.value = value;
        setValue(value);
    });

    // Initial values
    numberInput.value = state[stateKey];
    slider.value = logScale ? frequencyToSliderPosition(state[stateKey]) : state[stateKey];
}

function updateInfoText() {
    const { freq1, freq2, speed } = state;
    const beatFreq = Math.abs(freq1 - freq2);
    const averageFreq = (freq1 + freq2) / 2;

    const beatPart = beatFreq > 0.001
        ? ` (period <b>${niceNumber(1 / beatFreq)} s</b>)`
        : " (no beats)";

    byId("info-text").innerHTML =
        `Beat frequency <b>${round(beatFreq, 2)} Hz</b>${beatPart} · ` +
        `Average frequency <b>${round(averageFreq, 2)} Hz</b> · ` +
        `λ₁ <b>${niceNumber(speed / freq1)} m</b>, λ₂ <b>${niceNumber(speed / freq2)} m</b>`;
}


/* ==========================================================================
   Drawing
   ========================================================================== */

/** Match the canvas resolution to its size on screen (sharp on retina displays). */
function prepareCanvas(canvas) {
    const pixelRatio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (canvas.width !== Math.round(width * pixelRatio) ||
        canvas.height !== Math.round(height * pixelRatio)) {
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
    }

    const ctx = canvas.getContext("2d");
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    return { ctx, width, height };
}

/**
 * Draws one graph.
 *
 * options:
 *   xMin, xMax   horizontal range
 *   xTicks       number of vertical grid intervals
 *   yMax         the vertical range is -yMax .. +yMax
 *   xLabel       text under the right end of the axis
 *   series       [{ fn(x), color, width, dash }]  curves to draw
 *   envelope     fn(x) used to shade a band (optional)
 *   marker       { x, y, color } a dot (optional)
 */
function drawGraph(canvas, options) {
    const { ctx, width, height } = prepareCanvas(canvas);

    // Space around the plotting area for labels
    const margin = { left: 44, right: 12, top: 8, bottom: 30 };
    const plot = {
        left: margin.left,
        top: margin.top,
        width: width - margin.left - margin.right,
        height: height - margin.top - margin.bottom,
    };

    // Convert data coordinates to pixels
    const toPixelX = (x) => plot.left + (x - options.xMin) / (options.xMax - options.xMin) * plot.width;
    const toPixelY = (y) => plot.top + plot.height / 2 - (y / options.yMax) * plot.height / 2;

    ctx.clearRect(0, 0, width, height);
    drawGridAndLabels(ctx, options, plot, toPixelX, toPixelY, height);

    // Everything below is clipped to the plotting area
    ctx.save();
    ctx.beginPath();
    ctx.rect(plot.left, plot.top, plot.width, plot.height);
    ctx.clip();

    if (options.envelope) drawEnvelopeBand(ctx, options, plot, toPixelX, toPixelY);
    options.series.forEach((series) => drawSeries(ctx, series, options, plot, toPixelX, toPixelY));
    if (options.marker) drawMarker(ctx, options.marker, toPixelX, toPixelY);

    ctx.restore();
}

function drawGridAndLabels(ctx, options, plot, toPixelX, toPixelY, canvasHeight) {
    ctx.font = '12px system-ui, sans-serif';
    ctx.lineWidth = 1;
    ctx.strokeStyle = cssColor("--grid");
    ctx.fillStyle = cssColor("--muted");

    // Vertical grid lines with x labels
    ctx.textAlign = "center";
    for (let i = 0; i <= options.xTicks; i++) {
        const x = options.xMin + (options.xMax - options.xMin) * i / options.xTicks;
        const pixelX = toPixelX(x);
        ctx.beginPath();
        ctx.moveTo(pixelX, plot.top);
        ctx.lineTo(pixelX, plot.top + plot.height);
        ctx.stroke();
        ctx.fillText(niceNumber(x), pixelX, canvasHeight - 12);
    }

    // Horizontal grid lines with y labels
    ctx.textAlign = "right";
    const yValues = [-options.yMax, -options.yMax / 2, 0, options.yMax / 2, options.yMax];
    yValues.forEach((y) => {
        const pixelY = toPixelY(y);
        ctx.beginPath();
        ctx.moveTo(plot.left, pixelY);
        ctx.lineTo(plot.left + plot.width, pixelY);
        ctx.stroke();
        ctx.fillText(round(y, 1), plot.left - 6, pixelY + 4);
    });

    // The y = 0 axis, slightly stronger
    ctx.strokeStyle = cssColor("--axis");
    ctx.beginPath();
    ctx.moveTo(plot.left, toPixelY(0));
    ctx.lineTo(plot.left + plot.width, toPixelY(0));
    ctx.stroke();

    // Axis name
    ctx.fillStyle = cssColor("--muted");
    ctx.textAlign = "right";
    ctx.fillText(options.xLabel, plot.left + plot.width, canvasHeight - 1);
}

/** Shades the area between +envelope and -envelope. */
function drawEnvelopeBand(ctx, options, plot, toPixelX, toPixelY) {
    const steps = Math.round(plot.width);
    const xAt = (i) => options.xMin + (options.xMax - options.xMin) * i / steps;

    ctx.fillStyle = cssColor("--sum");
    ctx.globalAlpha = 0.25;
    ctx.beginPath();

    // Along the top edge, left to right
    for (let i = 0; i <= steps; i++) {
        const x = xAt(i);
        if (i === 0) ctx.moveTo(toPixelX(x), toPixelY(options.envelope(x)));
        else ctx.lineTo(toPixelX(x), toPixelY(options.envelope(x)));
    }
    // Back along the bottom edge, right to left
    for (let i = steps; i >= 0; i--) {
        const x = xAt(i);
        ctx.lineTo(toPixelX(x), toPixelY(-options.envelope(x)));
    }

    ctx.fill();
    ctx.globalAlpha = 1;
}

/** Draws one curve by sampling it twice per pixel. */
function drawSeries(ctx, series, options, plot, toPixelX, toPixelY) {
    const samples = Math.max(2, Math.round(plot.width * 2));

    ctx.strokeStyle = cssColor(series.color);
    ctx.lineWidth = series.width || 2;
    ctx.setLineDash(series.dash || []);
    ctx.beginPath();

    for (let i = 0; i <= samples; i++) {
        const x = options.xMin + (options.xMax - options.xMin) * i / samples;
        const y = series.fn(x);
        if (i === 0) ctx.moveTo(toPixelX(x), toPixelY(y));
        else ctx.lineTo(toPixelX(x), toPixelY(y));
    }

    ctx.stroke();
    ctx.setLineDash([]);
}

function drawMarker(ctx, marker, toPixelX, toPixelY) {
    ctx.fillStyle = cssColor(marker.color);
    ctx.beginPath();
    ctx.arc(toPixelX(marker.x), toPixelY(marker.y), 5, 0, TWO_PI);
    ctx.fill();
}

/** Draws all three graphs for the current state. */
function drawAllGraphs() {
    const { freq1, freq2, speed, waveTime } = state;

    // y vs x for each wave (a snapshot at the current time)
    drawGraph(byId("wave1-canvas"), {
        xMin: 0,
        xMax: WAVELENGTHS_SHOWN * speed / freq1,
        xTicks: WAVELENGTHS_SHOWN,
        yMax: 1,
        xLabel: "x (m)",
        series: [{ fn: (x) => waveHeight(freq1, x, waveTime), color: "--wave1" }],
    });

    drawGraph(byId("wave2-canvas"), {
        xMin: 0,
        xMax: WAVELENGTHS_SHOWN * speed / freq2,
        xTicks: WAVELENGTHS_SHOWN,
        yMax: 1,
        xLabel: "x (m)",
        series: [{ fn: (x) => waveHeight(freq2, x, waveTime), color: "--wave2" }],
    });

    // y vs t for the sum. With too many cycles to see, only the shaded band is drawn.
    const averageFreq = (freq1 + freq2) / 2;
    const tooManyCycles = averageFreq * SUM_GRAPH_SECONDS > MAX_DRAWN_CYCLES;

    const dashedEnvelope = { color: "--axis", width: 1.5, dash: [6, 5] };
    const series = [
        { fn: envelopeHeight, ...dashedEnvelope },
        { fn: (t) => -envelopeHeight(t), ...dashedEnvelope },
    ];
    if (!tooManyCycles) series.push({ fn: sumHeight, color: "--sum", width: 2 });

    // The dot sweeps across the graph while the animation runs
    const markerTime = (state.realTime / MARKER_SWEEP_SECONDS % 1) * SUM_GRAPH_SECONDS;

    byId("band-note").textContent = tooManyCycles
        ? "Too many cycles to draw one by one. The shaded band shows where the wave swings, and its edge is the beat envelope."
        : "";

    drawGraph(byId("sum-canvas"), {
        xMin: 0,
        xMax: SUM_GRAPH_SECONDS,
        xTicks: 10,
        yMax: 2,
        xLabel: "t (s)",
        series,
        envelope: tooManyCycles ? envelopeHeight : null,
        marker: {
            x: markerTime,
            y: tooManyCycles ? envelopeHeight(markerTime) : sumHeight(markerTime),
            color: "--sum",
        },
    });
}


/* ==========================================================================
   Animation
   ========================================================================== */

let lastFrameTime = performance.now();

function animationFrame(now) {
    const elapsed = Math.min(0.05, (now - lastFrameTime) / 1000); // seconds, capped
    lastFrameTime = now;

    if (state.animating) {
        // Slow the waves down at high frequencies so they don't flicker
        const speedFactor = Math.min(0.25, 1.5 / Math.max(state.freq1, state.freq2));
        state.waveTime += elapsed * speedFactor;
        state.realTime += elapsed;
    }

    drawAllGraphs();
    requestAnimationFrame(animationFrame);
}

function setupAnimationButton() {
    const button = byId("animation-button");

    const prefersReducedMotion =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) state.animating = false;

    const updateLabel = () => { button.textContent = state.animating ? "Pause" : "Play"; };
    updateLabel();

    button.addEventListener("click", () => {
        state.animating = !state.animating;
        updateLabel();
    });
}


/* ==========================================================================
   Sound (Web Audio API)

   If both frequencies are at least 50 Hz they are played as they are, so you
   hear the real beat. Lower frequencies are inaudible, so both tones are
   shifted up around 440 Hz. The shift keeps the *difference* between them,
   and the difference is what produces the beat.
   ========================================================================== */

let audioContext = null;
let oscillator1 = null;
let oscillator2 = null;
let masterGain = null;
let soundOn = false;

function playsRealFrequencies() {
    return Math.min(state.freq1, state.freq2) >= DIRECT_SOUND_MIN_HZ;
}

/** The two pitches (Hz) that will actually be played. */
function audibleFrequencies() {
    const { freq1, freq2 } = state;
    const average = (freq1 + freq2) / 2;

    const pitches = playsRealFrequencies()
        ? [freq1, freq2]
        : [FALLBACK_SOUND_CENTER_HZ + freq1 - average, FALLBACK_SOUND_CENTER_HZ + freq2 - average];

    return pitches.map((pitch) => Math.min(SOUND_MAX_HZ, Math.max(SOUND_MIN_HZ, pitch)));
}

function updateSound() {
    const [pitch1, pitch2] = audibleFrequencies();
    const beatFreq = round(Math.abs(state.freq1 - state.freq2), 2);

    byId("sound-text").textContent = playsRealFrequencies()
        ? `Sound: playing your frequencies directly (${round(state.freq1, 2)} Hz and ${round(state.freq2, 2)} Hz), so you hear the real ${beatFreq} Hz beat.`
        : `Sound: frequencies this low are inaudible, so tones at ${round(pitch1, 1)} Hz and ${round(pitch2, 1)} Hz play instead. They keep the same ${beatFreq} Hz difference, so you hear the same beat.`;

    // If sound has been started, glide the oscillators to the new pitches
    if (audioContext) {
        const now = audioContext.currentTime;
        oscillator1.frequency.setTargetAtTime(pitch1, now, 0.02);
        oscillator2.frequency.setTargetAtTime(pitch2, now, 0.02);
    }
}

/** Creates the two oscillators. Browsers only allow this after a click. */
function startAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;

    audioContext = new AudioContextClass();
    oscillator1 = audioContext.createOscillator();
    oscillator2 = audioContext.createOscillator();
    masterGain = audioContext.createGain();

    const gain1 = audioContext.createGain();
    const gain2 = audioContext.createGain();
    gain1.gain.value = 0.5;
    gain2.gain.value = 0.5;

    const [pitch1, pitch2] = audibleFrequencies();
    oscillator1.frequency.value = pitch1;
    oscillator2.frequency.value = pitch2;

    oscillator1.connect(gain1);
    oscillator2.connect(gain2);
    gain1.connect(masterGain);
    gain2.connect(masterGain);
    masterGain.connect(audioContext.destination);

    masterGain.gain.value = 0; // start muted; the button turns it on
    oscillator1.start();
    oscillator2.start();
    return true;
}

function setupSoundButton() {
    const button = byId("sound-button");

    button.addEventListener("click", () => {
        if (!audioContext && !startAudio()) {
            byId("sound-text").textContent = "This browser does not support audio.";
            return;
        }
        if (audioContext.state === "suspended") audioContext.resume();

        soundOn = !soundOn;
        masterGain.gain.setTargetAtTime(soundOn ? SOUND_VOLUME : 0, audioContext.currentTime, 0.03);
        button.textContent = soundOn ? "Mute" : "Play sound";
        button.setAttribute("aria-pressed", String(soundOn));
    });
}


/* ==========================================================================
   Start
   ========================================================================== */

linkControl({ stateKey: "freq1", numberId: "freq1-number", sliderId: "freq1-slider", logScale: true });
linkControl({ stateKey: "freq2", numberId: "freq2-number", sliderId: "freq2-slider", logScale: true });
linkControl({ stateKey: "speed", numberId: "speed-number", sliderId: "speed-slider" });

setupAnimationButton();
setupSoundButton();

updateInfoText();
updateSound();
requestAnimationFrame(animationFrame);
