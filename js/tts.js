/* ===== Voz neural (opcional): OpenAI TTS ou ElevenLabs =====
   Se nada estiver configurado, o app usa a voz do navegador (browserSpeak).
   As chaves ficam só no localStorage deste navegador. */
const TTS = {
  cfg() { try { return Object.assign({ provider: 'browser', oaKey: '', oaVoice: 'nova', elKey: '', elVoice: '21m00Tcm4TlvDq8ikWAM' }, JSON.parse(localStorage.getItem('et.tts'))); } catch { return { provider: 'browser', oaKey: '', oaVoice: 'nova', elKey: '', elVoice: '21m00Tcm4TlvDq8ikWAM' }; } },
  set(c) { localStorage.setItem('et.tts', JSON.stringify(c)); },
  enabled() { const c = this.cfg(); return (c.provider === 'openai' && c.oaKey) || (c.provider === 'eleven' && c.elKey); },
  cache: new Map(), audio: null, seq: 0, lastError: '',

  stop() { this.seq++; if (this.audio) { try { this.audio.pause(); } catch {} this.audio = null; } },

  async fetchAudio(text) {
    const c = this.cfg(), key = [c.provider, c.provider === 'openai' ? c.oaVoice : c.elVoice, text].join('|');
    if (this.cache.has(key)) return this.cache.get(key);
    let r;
    if (c.provider === 'openai') {
      r = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + c.oaKey, 'content-type': 'application/json' },
        body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: c.oaVoice, input: text, response_format: 'mp3',
          instructions: 'Speak in a warm, natural, friendly American English accent at a calm pace, clear and expressive, like a kind teacher talking to a language learner.' }),
      });
    } else {
      r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(c.elVoice)}?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: { 'xi-api-key': c.elKey, 'content-type': 'application/json' },
        body: JSON.stringify({ text, model_id: 'eleven_flash_v2_5', voice_settings: { stability: 0.5, similarity_boost: 0.8 } }),
      });
    }
    if (!r.ok) {
      let m = ''; try { m = (await r.json()).error?.message || (await r.clone().text()); } catch {}
      throw new Error(r.status === 401 ? 'chave de voz inválida (401)' : `erro ${r.status} ${String(m).slice(0, 120)}`);
    }
    const url = URL.createObjectURL(await r.blob());
    this.cache.set(key, url);
    return url;
  },

  async say(text, slow, onend) {
    const id = ++this.seq;
    if (this.audio) { try { this.audio.pause(); } catch {} }
    try {
      const url = await this.fetchAudio(text);
      if (id !== this.seq) return; // outra fala começou/cancelou
      const a = new Audio(url); this.audio = a;
      a.playbackRate = slow ? 0.72 : Math.min(1.2, Math.max(0.7, S.settings.rate + 0.05));
      if (onend) { a.onended = onend; a.onerror = onend; }
      await a.play();
      this.lastError = '';
    } catch (err) {
      if (id !== this.seq) return;
      this.lastError = err.message;
      console.warn('Voz neural falhou, usando a do navegador:', err.message);
      toast('Voz neural indisponível (' + err.message + '). Usando a voz do navegador.');
      browserSpeak(text, slow, onend);
    }
  },
};

function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 4500);
}

/** Fala o texto com a melhor voz disponível. */
function speak(text, slow = false, onend) {
  if (TTS.enabled()) { if ('speechSynthesis' in window) speechSynthesis.cancel(); return TTS.say(text, slow, onend); }
  TTS.stop();
  return browserSpeak(text, slow, onend);
}

function stopAudio() { TTS.stop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
