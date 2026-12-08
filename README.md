# Wave Beats Lab

An interactive physics simulator built with **HTML, CSS, JavaScript, and HTML5 Canvas** to visualize **wave superposition** and **beating** for a *Vibrations and Waves* engineering course at Ain Shams University.

---

## Overview

When two waves with slightly different frequencies travel through the same medium and overlap, their displacements add together according to the **superposition principle**. Instead of a constant amplitude, the resulting wave swells and fades periodically at the **beat frequency** $|f_1 - f_2|$.

This web application lets you adjust wave frequencies and propagation speed in real time, inspect individual spatial waveforms alongside their combined time-domain interference pattern, and hear the resulting acoustic beat[cite: 1].

---

## Features

- **Interactive Wave Controls**
  - Adjust **Wave 1 frequency ($f_1$)** and **Wave 2 frequency ($f_2$)** in $\text{Hz}$ via synced sliders and numeric inputs[cite: 1].
  - Adjust **Wave speed ($v$)** in $\text{m/s}$ to see how wavelengths scale dynamically[cite: 1].
  - **Pause / Resume** animation playback at any moment[cite: 1].
- **Real-Time Calculated Metrics**
  - Displays live values for **Beat frequency** ($f_{\text{beat}}$), **Beat period** ($T_{\text{beat}}$), **Average (carrier) frequency** ($f_{\text{avg}}$), and individual **wavelengths** ($\lambda_1, \lambda_2$)[cite: 1].
- **Multi-Graph HTML5 Canvas Visualization**
  - **Wave 1 ($y$ vs. $x$):** Plots 4 wavelengths of the first traveling wave across position[cite: 1].
  - **Wave 2 ($y$ vs. $x$):** Plots 4 wavelengths of the second traveling wave across position[cite: 1].
  - **Superposition at $x = 0$ ($y$ vs. $t$):** Plots the combined wave $y_1 + y_2$ over a 1-second window with a dashed **beat envelope** curve so you can directly count envelope peaks[cite: 1].
- **Web Audio API Sound Synthesis**
  - Click **Play sound** to listen to the beat phenomenon[cite: 1].
  - When chosen frequencies are too low to be audible on standard speakers, the simulator automatically shifts the tones into an audible range (e.g., around $440\text{ Hz}$) while preserving the exact $|f_1 - f_2|$ difference so you hear the identical beat rate[cite: 1].
- **Built-in Mathematical Breakdown**
  - Includes a step-by-step derivation of the trigonometric sum-to-product identity and envelope equation directly below the plots[cite: 1].

---

## Physics & Mathematical Model

A traveling wave with frequency $f$ and speed $v$ is modeled as:

$$y(x, t) = \sin(\omega t - kx), \quad \omega = 2\pi f, \quad k = \frac{2\pi}{\lambda}, \quad \lambda = \frac{v}{f}$$

For two waves differing only in frequency ($f_1$ and $f_2$):

$$y_1(x, t) = \sin\left(2\pi f_1 t - \frac{2\pi f_1 x}{v}\right)$$

$$y_2(x, t) = \sin\left(2\pi f_2 t - \frac{2\pi f_2 x}{v}\right)$$

At $x = 0$, applying the superposition principle ($y = y_1 + y_2$) and the identity $\sin A + \sin B = 2\cos\left(\frac{A - B}{2}\right)\sin\left(\frac{A + B}{2}\right)$ yields:

$$y(0, t) = 2\cos\big(\pi (f_1 - f_2) t\big) \cdot \sin(2\pi f_{\text{avg}} t), \quad f_{\text{avg}} = \frac{f_1 + f_2}{2}$$

- **Slowly varying amplitude envelope (dashed curve):**
  $$A(t) = 2\big|\cos\big(\pi(f_1 - f_2)t\big)\big|$$
- **Beat frequency and beat period:**
  $$f_{\text{beat}} = |f_1 - f_2|, \quad T_{\text{beat}} = \frac{1}{|f_1 - f_2|}$$

---

## Tech Stack

- **HTML5** — Semantic structure and mathematical notation layout
- **CSS3** — Clean card-based responsive UI
- **Vanilla JavaScript (ES6+)** — Real-time physics calculations, animation loop, and Web Audio synthesis
- **HTML5 Canvas API** — High-DPI waveform and envelope rendering

---

## Getting Started

No build tools, package managers, or external dependencies are required.

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/MichealMoris/wave-beats-simulator.git](https://github.com/MichealMoris/wave-beats-simulator.git)
   cd wave-beats-simulator