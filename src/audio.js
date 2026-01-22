/**
 * Audio Manager - Handles all game sounds with Web Audio API ambient music
 */
class AudioManager {
    constructor() {
        this.sounds = {};
        this.sfxVolume = 0.7;
        this.musicVolume = 0.3;
        this.muted = false;
        this.initialized = false;
        this.audioContext = null;
        this.musicNodes = [];
        this.isMusicPlaying = false;
        this.musicGain = null;
    }

    /**
     * Initialize audio context and sounds
     */
    init() {
        if (this.initialized) return;

        // Create Web Audio context for ambient music
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Sound Effects
        this.sounds = {
            correct: this.createBeepSound(880, 0.15, 'sine'),
            wrong: this.createBeepSound(220, 0.2, 'sawtooth'),
            yourTurn: this.createBeepSound(660, 0.3, 'sine'),
            tick: this.createBeepSound(440, 0.05, 'sine'),
            roundEnd: this.createBeepSound(523, 0.4, 'triangle'),
            victory: this.createChordSound([523, 659, 784], 0.5),
            join: this.createBeepSound(550, 0.15, 'sine'),
            pop: this.createBeepSound(600, 0.1, 'sine'),
            click: this.createBeepSound(500, 0.05, 'sine')
        };

        this.initialized = true;
        console.log('Audio system initialized');
    }

    /**
     * Create a simple beep sound
     */
    createBeepSound(frequency, duration, type = 'sine') {
        return {
            play: () => {
                if (this.muted || !this.audioContext) return;

                // Resume context on user interaction
                if (this.audioContext.state === 'suspended') {
                    this.audioContext.resume();
                }

                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();

                osc.connect(gain);
                gain.connect(this.audioContext.destination);

                osc.frequency.value = frequency;
                osc.type = type;

                const now = this.audioContext.currentTime;
                gain.gain.setValueAtTime(this.sfxVolume * 0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

                osc.start(now);
                osc.stop(now + duration);
            }
        };
    }

    /**
     * Create a chord sound (multiple notes)
     */
    createChordSound(frequencies, duration) {
        return {
            play: () => {
                if (this.muted || !this.audioContext) return;

                frequencies.forEach((freq, i) => {
                    setTimeout(() => {
                        const osc = this.audioContext.createOscillator();
                        const gain = this.audioContext.createGain();

                        osc.connect(gain);
                        gain.connect(this.audioContext.destination);

                        osc.frequency.value = freq;
                        osc.type = 'sine';

                        const now = this.audioContext.currentTime;
                        gain.gain.setValueAtTime(this.sfxVolume * 0.2, now);
                        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

                        osc.start(now);
                        osc.stop(now + duration);
                    }, i * 100);
                });
            }
        };
    }

    /**
     * Start ambient background music (soft procedural)
     */
    startAmbientMusic() {
        if (this.muted || this.isMusicPlaying || !this.audioContext) return;

        // Resume context if suspended (browser autoplay policy)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        this.isMusicPlaying = true;

        // Create master gain for music
        this.musicGain = this.audioContext.createGain();
        this.musicGain.gain.value = this.musicVolume * 0.12;
        this.musicGain.connect(this.audioContext.destination);

        // Ambient pad notes (soft ethereal chords - pentatonic scale)
        const notes = [
            { freq: 130.81, dur: 10 },  // C3
            { freq: 146.83, dur: 10 },  // D3
            { freq: 164.81, dur: 10 },  // E3
            { freq: 196.00, dur: 10 },  // G3
            { freq: 220.00, dur: 10 },  // A3
        ];

        // Start looping ambient pads
        this.playAmbientLoop(notes);

        console.log('🎵 Ambient music started');
    }

    /**
     * Play ambient loop with random note selection
     */
    playAmbientLoop(notes) {
        if (!this.isMusicPlaying || this.muted) return;

        // Play 2-3 random notes as a soft chord
        const shuffled = [...notes].sort(() => Math.random() - 0.5);
        const selectedNotes = shuffled.slice(0, 2 + Math.floor(Math.random() * 2));

        selectedNotes.forEach((note, i) => {
            setTimeout(() => {
                if (!this.isMusicPlaying || this.muted) return;
                this.playAmbientNote(note.freq, note.dur);
            }, i * 500);
        });

        // Loop with slight variation in timing
        const loopTime = 6000 + Math.random() * 2000;
        this.musicLoopTimeout = setTimeout(() => {
            if (this.isMusicPlaying && !this.muted) {
                this.playAmbientLoop(notes);
            }
        }, loopTime);
    }

    /**
     * Play a single ambient note with fade in/out
     */
    playAmbientNote(frequency, duration) {
        if (!this.audioContext || !this.musicGain) return;

        const osc = this.audioContext.createOscillator();
        const noteGain = this.audioContext.createGain();

        osc.connect(noteGain);
        noteGain.connect(this.musicGain);

        osc.type = 'sine';
        osc.frequency.value = frequency;

        const now = this.audioContext.currentTime;

        // Smooth fade in
        noteGain.gain.setValueAtTime(0, now);
        noteGain.gain.linearRampToValueAtTime(0.4, now + 2);

        // Sustain then smooth fade out
        noteGain.gain.linearRampToValueAtTime(0.35, now + duration - 3);
        noteGain.gain.linearRampToValueAtTime(0, now + duration);

        osc.start(now);
        osc.stop(now + duration);

        this.musicNodes.push({ osc, gain: noteGain });
    }

    /**
     * Stop ambient music
     */
    stopAmbientMusic() {
        this.isMusicPlaying = false;

        if (this.musicLoopTimeout) {
            clearTimeout(this.musicLoopTimeout);
        }

        // Fade out music nodes
        this.musicNodes.forEach(node => {
            try {
                if (node.gain && this.audioContext) {
                    const now = this.audioContext.currentTime;
                    node.gain.gain.linearRampToValueAtTime(0, now + 0.5);
                }
                setTimeout(() => {
                    try { node.osc.stop(); } catch (e) { }
                }, 600);
            } catch (e) {
                // Already stopped
            }
        });
        this.musicNodes = [];

        console.log('🎵 Ambient music stopped');
    }

    /**
     * Play a sound effect
     */
    playSFX(name) {
        if (this.muted) return;

        // Resume context on user interaction
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        if (this.sounds[name] && this.sounds[name].play) {
            this.sounds[name].play();
        }
    }

    /**
     * Toggle mute
     */
    toggleMute() {
        this.muted = !this.muted;

        if (this.muted) {
            this.stopAmbientMusic();
        } else {
            this.startAmbientMusic();
        }

        return this.muted;
    }

    /**
     * Set mute state
     */
    setMuted(muted) {
        this.muted = muted;
        if (muted) {
            this.stopAmbientMusic();
        }
    }

    /**
     * Set music volume
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.musicGain) {
            this.musicGain.gain.value = this.musicVolume * 0.12;
        }
    }
}

// Global audio manager instance
window.audioManager = new AudioManager();
