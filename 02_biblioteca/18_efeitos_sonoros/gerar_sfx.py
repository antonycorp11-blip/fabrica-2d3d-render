"""
02_biblioteca/18_efeitos_sonoros/gerar_sfx.py
Sintetizador local determinístico (NumPy + SciPy) que gera:
  - 16 Efeitos Sonoros (SFX) reutilizáveis em WAV 44.1kHz mono/estéreo
  - 4 Trilhas Musicais (BGM) de 75s com arcos emocionais (Comédia, Aventura, Mistério/Tensão, Épico)
"""
import os
import json
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
BASE = "/Users/aquillesantony/Desktop/Videos "
SFX_DIR = os.path.join(BASE, "02_biblioteca/18_efeitos_sonoros/wavs")
BGM_DIR = os.path.join(BASE, "08_narracao_audio/bgm")
os.makedirs(SFX_DIR, exist_ok=True)
os.makedirs(BGM_DIR, exist_ok=True)

def save_wav(path, sig):
    sig = np.nan_to_num(sig)
    peak = np.max(np.abs(sig)) + 1e-9
    if peak > 0.95:
        sig = sig * (0.92 / peak)
    pcm = np.clip(sig * 32767.0, -32768, 32767).astype(np.int16)
    wavfile.write(path, SR, pcm)

def lowpass(sig, cutoff, order=3):
    b, a = butter(order, min(0.98, cutoff / (SR / 2)), btype='low')
    return lfilter(b, a, sig)

def bandpass(sig, low, high, order=2):
    b, a = butter(order, [max(0.001, low / (SR / 2)), min(0.98, high / (SR / 2))], btype='band')
    return lfilter(b, a, sig)

def build_sfx_library():
    rng = np.random.default_rng(42)
    catalog = []

    def add(name, desc, uso, sig):
        out = os.path.join(SFX_DIR, f"{name}.wav")
        save_wav(out, sig)
        catalog.append({"id": name, "arquivo": f"wavs/{name}.wav", "duracao_s": round(len(sig) / SR, 2), "descricao": desc, "uso": uso})

    # 1. pop_badge — crisp UI/sweat/badge pop
    t = np.linspace(0, 0.16, int(SR * 0.16))
    f = 340 + 680 * np.exp(-t * 32)
    env = np.exp(-t * 28) * (1 - np.exp(-t * 400))
    add("pop_badge", "Pop elástico nítido", "Entrada de badge 2D, gotas de suor, legenda de impacto", np.sin(2 * np.pi * np.cumsum(f) / SR) * env * 0.85)

    # 2. whip_pan — directional swoosh (Ref 01 F0421-430)
    t = np.linspace(0, 0.34, int(SR * 0.34))
    n = rng.normal(0, 1, len(t))
    env = np.sin(np.pi * t / 0.34) ** 1.6
    sig = bandpass(n, 320, 2400) * env * 0.9 + np.sin(2 * np.pi * (160 + 420 * t / 0.34) * t) * env * 0.18
    add("whip_pan", "Whoosh direcional rápido", "Transições whip-pan de 8–10 frames e cortes rápidos", sig)

    # 3. whoosh_suave — soft air whoosh
    t = np.linspace(0, 0.45, int(SR * 0.45))
    n = rng.normal(0, 1, len(t))
    env = np.sin(np.pi * t / 0.45) ** 2
    add("whoosh_suave", "Whoosh suave de câmera", "Push-in, virada de página, movimento amplo", bandpass(n, 200, 1300) * env * 0.75)

    # 4. impacto_boom — cinematic sub drop / reveal hit
    t = np.linspace(0, 0.95, int(SR * 0.95))
    f = 135 * np.exp(-t * 5.5) + 38
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.8)
    punch = lowpass(rng.normal(0, 1, len(t)), 420) * np.exp(-t * 18) * 0.65
    add("impacto_boom", "Impacto cinematográfico grave", "Clímax, reviravolta, número chocante, susto", (sub + punch) * 0.9)

    # 5. ding_ideia — bright chime / discovery / counter up
    t = np.linspace(0, 0.75, int(SR * 0.75))
    sig = (np.sin(2 * np.pi * 1046.5 * t) * 0.55 + np.sin(2 * np.pi * 1567.98 * t) * 0.3 + np.sin(2 * np.pi * 2093 * t) * 0.15) * np.exp(-t * 5.2)
    add("ding_ideia", "Sino cristalino de ideia/vitória", "Descoberta, lucro, badge positivo, solução inteligente", sig * 0.8)

    # 6. relogio_tictac — crisp clock tick-tock (Ref 01)
    t = np.linspace(0, 1.0, SR)
    sig = np.zeros_like(t)
    for pos, freq in [(0.05, 1900), (0.55, 1450)]:
        idx = int(pos * SR)
        tt = np.linspace(0, 0.04, int(SR * 0.04))
        click = (np.sin(2 * np.pi * freq * tt) + 0.5 * rng.normal(0, 1, len(tt))) * np.exp(-tt * 140)
        sig[idx:idx+len(click)] += click * 0.85
    add("relogio_tictac", "Tic-tac de relógio de parede", "Espera, passagem de tempo, tédio, contagem", sig)

    # 7. trovao_raio — thunder crack + rumble (Ref 02 F0176)
    t = np.linspace(0, 1.6, int(SR * 1.6))
    n = rng.normal(0, 1, len(t))
    crack = bandpass(n, 400, 3800) * np.exp(-t * 14) * 0.9
    rumble = lowpass(n, 220) * np.exp(-t * 1.8) * (0.6 + 0.4 * np.sin(t * 11)) * 1.1
    add("trovao_raio", "Trovão + estalo de relâmpago", "Tempestades, crises, drama extremo", crack + rumble)

    # 8. apito_juiz — referee whistle (sports / alert)
    t = np.linspace(0, 0.62, int(SR * 0.62))
    pea = 1 + 0.25 * np.sin(2 * np.pi * 34 * t)
    env = np.minimum(1, t / 0.03) * np.minimum(1, (0.62 - t) / 0.06)
    sig = (np.sin(2 * np.pi * 2850 * t) * 0.7 + np.sin(2 * np.pi * 2920 * t) * 0.3) * pea * env * 0.55
    add("apito_juiz", "Apito esportivo / alerta", "Futebol, partida, regra quebrada, início de ação", sig)

    # 9. gol_torcida — stadium crowd roar / cheer
    t = np.linspace(0, 1.5, int(SR * 1.5))
    n = rng.normal(0, 1, len(t))
    env = (1 - np.exp(-t * 8)) * np.exp(-t * 1.1)
    sig = (bandpass(n, 350, 1800) * 0.7 + bandpass(n, 900, 3200) * 0.4) * env
    add("gol_torcida", "Explosão de torcida / aplausos", "Gols, vitórias, comemorações em massa", sig * 0.85)

    # 10. suspense_riser — rising tension sweep
    t = np.linspace(0, 1.2, int(SR * 1.2))
    f = 90 * np.exp(t * 1.4)
    n = bandpass(rng.normal(0, 1, len(t)), 400, 2600) * (t / 1.2) ** 2 * 0.35
    sig = (np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / 1.2) ** 1.6 * 0.55 + n)
    add("suspense_riser", "Riser crescente de suspense", "Antes do clímax ou plot twist", sig * 0.85)

    # 11. boing_comico — playful spring boing
    t = np.linspace(0, 0.42, int(SR * 0.42))
    f = 180 + 260 * (t / 0.42) + 55 * np.sin(2 * np.pi * 16 * t)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5) * 0.8
    add("boing_comico", "Mola cômica suave", "Reações absurdas, entradas elásticas, comédia", sig)

    # 12. splash_agua — water splash
    t = np.linspace(0, 0.7, int(SR * 0.7))
    n = rng.normal(0, 1, len(t))
    env = (1 - np.exp(-t * 45)) * np.exp(-t * 4.5)
    sig = (bandpass(n, 600, 4200) * 0.7 + lowpass(n, 320) * np.exp(-t * 12) * 0.6) * env
    add("splash_agua", "Respingo / mergulho na água", "Ilha, navio, pesca, chuva forte", sig * 0.85)

    # 13. papel_virando — page flip / calendar turn
    t = np.linspace(0, 0.25, int(SR * 0.25))
    n = rng.normal(0, 1, len(t))
    env = np.sin(np.pi * t / 0.25) ** 1.4
    add("papel_virando", "Folha de calendário / documento virando", "Saltos temporais, leis, arquivos", bandpass(n, 1100, 5200) * env * 0.75)

    # 14. erro_queda — downward comedic/dramatic slide
    t = np.linspace(0, 0.55, int(SR * 0.55))
    f = 420 * np.exp(-t * 2.2)
    sig = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.65 + np.sin(4 * np.pi * np.cumsum(f) / SR) * 0.2) * np.exp(-t * 2.6)
    add("erro_queda", "Descida melancólica / derrota", "Frustração, plano que falha, solidão", sig * 0.8)

    # 15. moeda_caixa — bright double coin chime
    t = np.linspace(0, 0.55, int(SR * 0.55))
    sig = np.zeros_like(t)
    for off, freq in [(0.0, 1318.5), (0.09, 1760.0)]:
        idx = int(off * SR)
        tt = np.linspace(0, 0.42, int(SR * 0.42))
        tone = (np.sin(2 * np.pi * freq * tt) + 0.35 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 9.0)
        end = min(len(sig), idx + len(tone))
        sig[idx:end] += tone[:end-idx] * 0.7
    add("moeda_caixa", "Som de moeda / lucro", "Dinheiro, economia, salário, recompensa", sig)

    # 16. camera_click — crisp shutter / record stamp
    t = np.linspace(0, 0.14, int(SR * 0.14))
    n = rng.normal(0, 1, len(t))
    sig = bandpass(n, 1400, 6500) * (np.exp(-t * 65) + 0.6 * np.exp(-((t - 0.055) ** 2) / 0.0001))
    add("camera_click", "Clique fotográfico / carimbo", "Evidências, fatos históricos, manchetes", sig * 0.8)

    with open(os.path.join(BASE, "02_biblioteca/18_efeitos_sonoros/catalogo_sfx.json"), "w", encoding="utf-8") as f:
        json.dump(catalog, f, indent=2, ensure_ascii=False)
    print(f"Generated {len(catalog)} SFX wavs.")

def synth_pluck(freq, dur, brightness=0.5):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        np.sin(2 * np.pi * freq * t) * 0.65
        + np.sin(2 * np.pi * freq * 2 * t) * (0.22 * brightness)
        + np.sin(2 * np.pi * freq * 3 * t) * (0.08 * brightness)
    )
    env = (1 - np.exp(-t * 140)) * np.exp(-t * (4.2 / max(0.25, dur)))
    return sig * env

def build_bgm_tracks():
    dur_total = 75.0
    n_samples = int(SR * dur_total)

    def render_bgm(filename, bpm, bass_prog, arp_prog, mode="comedia"):
        beat = 60.0 / bpm
        buf = np.zeros(n_samples, dtype=np.float64)
        step = 0
        t_cur = 0.0
        while t_cur < dur_total - 0.5:
            bar = (step // 4) % len(bass_prog)
            # Soft warm bass pulse on beats 0 and 2
            if step % 2 == 0:
                bfreq = bass_prog[bar]
                note = synth_pluck(bfreq, beat * 1.4, brightness=0.35) * 0.36
                idx = int(t_cur * SR)
                end = min(n_samples, idx + len(note))
                buf[idx:end] += note[:end - idx]
            # Playful marimba/pizzicato arpeggio on every eighth
            chord = arp_prog[bar]
            afreq = chord[step % len(chord)]
            plk = synth_pluck(afreq, beat * 0.65, brightness=0.6 if mode != "misterio" else 0.25) * 0.22
            idx = int(t_cur * SR)
            end = min(n_samples, idx + len(plk))
            buf[idx:end] += plk[:end - idx]

            # Subtle percussive tick on off-beats for momentum (like Ref 02!)
            if mode in ("aventura", "comedia") and step % 2 == 1:
                tt = np.linspace(0, 0.04, int(SR * 0.04))
                rng = np.random.default_rng(step + 100)
                hat = bandpass(rng.normal(0, 1, len(tt)), 3200, 7500) * np.exp(-tt * 95) * 0.06
                end = min(n_samples, idx + len(hat))
                buf[idx:end] += hat[:end - idx]

            t_cur += beat * 0.5
            step += 1

        # Warm ambient pad underneath
        t_all = np.linspace(0, dur_total, n_samples, endpoint=False)
        pad_root = bass_prog[0] * 2
        pad = (np.sin(2 * np.pi * pad_root * t_all) * 0.06 + np.sin(2 * np.pi * pad_root * 1.5 * t_all) * 0.04)
        buf += pad
        buf = lowpass(buf, 4200 if mode != "misterio" else 2200)
        # Smooth fade in/out
        fade = int(SR * 1.5)
        buf[:fade] *= np.linspace(0, 1, fade)
        buf[-fade:] *= np.linspace(1, 0, fade)
        save_wav(os.path.join(BGM_DIR, filename), buf * 0.72)

    # 1. Comédia / Curiosidade Irônica (estilo Ref 01) — C major / A minor pizzicato
    render_bgm(
        "bgm_comedia_curiosidade.wav", 112,
        [130.81, 110.0, 87.31, 98.0],
        [[261.63, 329.63, 392.0, 523.25], [220.0, 261.63, 329.63, 440.0], [174.61, 261.63, 349.23, 440.0], [196.0, 246.94, 293.66, 392.0]],
        mode="comedia"
    )
    # 2. Aventura / Esporte / Ritmo Dinâmico (estilo Ref 02) — D minor / F / C / G
    render_bgm(
        "bgm_aventura_epica.wav", 124,
        [146.83, 116.54, 130.81, 110.0],
        [[293.66, 349.23, 440.0, 587.33], [233.08, 293.66, 349.23, 466.16], [261.63, 329.63, 392.0, 523.25], [220.0, 277.18, 329.63, 440.0]],
        mode="aventura"
    )
    # 3. Mistério / História / Intriga — E minor dark pulse
    render_bgm(
        "bgm_misterio_historia.wav", 98,
        [82.41, 73.42, 65.41, 61.74],
        [[164.81, 196.0, 246.94, 329.63], [146.83, 196.0, 293.66, 392.0], [130.81, 196.0, 246.94, 329.63], [123.47, 185.0, 246.94, 369.99]],
        mode="misterio"
    )
    print("Generated 3 reusable BGM loops in 08_narracao_audio/bgm/.")

if __name__ == "__main__":
    build_sfx_library()
    build_bgm_tracks()
