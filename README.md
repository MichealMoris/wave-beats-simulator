# 🌊 Wave Beats Lab

An interactive physics simulation that visualizes **wave superposition and beats** through real-time graphs, adjustable frequencies, and audio playback.

Developed as an educational project under the supervision of **Dr. Salwa Eltaweel**, Faculty of Engineering, Ain Shams University.

## 📸 Project Preview

![Wave Beats Lab](assets/screenshot.png)

## 🎯 About the Project

Wave Beats Lab is an interactive educational tool designed to help students understand the physics of **superposition of sinusoidal waves and the phenomenon of beats**.

By adjusting the frequencies of two travelling waves, users can observe how their superposition produces constructive and destructive interference over time.

The simulation connects mathematical equations with visual representations, making abstract wave concepts easier to understand.

## ✨ Features

- **Adjustable Wave Frequencies:** Independently control the frequencies of two sinusoidal waves.
- **Adjustable Wave Speed:** Change the propagation speed and observe its effect on wavelength.
- **Real-Time Wave Visualization:** See both waves plotted against position.
- **Wave Superposition:** Visualize the resulting wave at a fixed position as a function of time.
- **Beat Envelope:** Observe the slowly varying amplitude envelope and identify its peaks.
- **Audio Playback:** Listen to the resulting beats through sound playback.
- **Audio Frequency Adaptation:** Since low-frequency oscillations are generally inaudible, the simulation uses audible tones while preserving the frequency difference.
- **Playback Controls:** Pause and resume the simulation.

## 🛠️ Technologies Used

The project was developed using the following web technologies:

| Technology | Purpose |
|---|---|
| **HTML5** | Structuring the web application and its interface. |
| **CSS3** | Styling, layout, responsiveness, and visual design. |
| **JavaScript (JS)** | Implementing simulation logic, mathematical calculations, and interactive controls. |
| **HTML Canvas API** | Rendering the waves, superposition graph, and beat envelope dynamically. |

## 📚 The Physics Behind It

### 1. Travelling Sinusoidal Waves

A travelling sinusoidal wave can be represented by:

$$
y(x,t)=\sin(\omega t-kx)
$$

Where:

- $\omega=2\pi f$ is the angular frequency.
- $k=\frac{2\pi}{\lambda}$ is the wave number.
- $\lambda=\frac{v}{f}$ is the wavelength.
- $v$ is the wave propagation speed.

### 2. Superposition of Two Waves

According to the superposition principle, when two waves meet at the same point, their displacements add:

$$
y=y_1+y_2
$$

At $x=0$, the two waves are:

$$
y_1=\sin(2\pi f_1t)
$$

$$
y_2=\sin(2\pi f_2t)
$$

Therefore:

$$
y=\sin(2\pi f_1t)+\sin(2\pi f_2t)
$$

Using the trigonometric identity:

$$
\sin A+\sin B=
2\sin\left(\frac{A+B}{2}\right)
\cos\left(\frac{A-B}{2}\right)
$$

We obtain:

$$
\boxed{
y=2\cos\left(\pi(f_1-f_2)t\right)
\sin\left(2\pi f_{\text{avg}}t\right)
}
$$

Where the average frequency is:

$$
f_{\text{avg}}=\frac{f_1+f_2}{2}
$$

This equation shows that the resulting wave consists of a rapidly oscillating sinusoidal wave multiplied by a slowly varying amplitude.

### 3. Beat Frequency

The amplitude periodically increases and decreases, producing the phenomenon known as **beats**.

The beat frequency is:

$$
\boxed{f_{\text{beat}}=|f_1-f_2|}
$$

The time between successive maximum-amplitude peaks is the beat period:

$$
\boxed{T_{\text{beat}}=\frac{1}{|f_1-f_2|}}
$$

### 4. Understanding the Beat Envelope

The amplitude envelope is:

$$
A(t)=2\left|\cos\left(\pi(f_1-f_2)t\right)\right|
$$

It represents the changing maximum amplitude of the resulting wave.

When the two frequencies are equal:

$$
f_1=f_2
$$

Therefore:

$$
f_{\text{beat}}=|f_1-f_2|=0
$$

No periodic beats occur.

## 🧪 Example

Consider two waves with the following frequencies:

$$
f_1=20\,\text{Hz},\qquad f_2=24\,\text{Hz}
$$

The beat frequency is:

$$
f_{\text{beat}}=|24-20|=4\,\text{Hz}
$$

The beat period is:

$$
T_{\text{beat}}=\frac{1}{4}=0.25\,\text{s}
$$

Therefore, the amplitude envelope reaches its maximum four times per second.

## 🎓 Educational Purpose

This project aims to bridge the gap between theoretical physics and practical visualization by allowing students to:

- Understand the superposition principle.
- Distinguish between individual waves and their resultant wave.
- Visualize constructive and destructive interference.
- Understand the relationship between frequency difference and beat frequency.
- Connect mathematical equations with graphical representations.
- Explore how changing wave parameters affects the resulting motion.

## 👨‍💻 Author

**Michelle Moris**

Engineering Student – Faculty of Engineering, Ain Shams University.

## 👩‍🏫 Supervision

**Dr. Salwa Eltaweel**

## 📄 License

This project is intended for educational purposes. You are welcome to explore and learn from it.
