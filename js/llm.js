/* ===== LLM: camada multi-provedor (sem dependências do resto do app) =====
   Provedores: Anthropic (Claude), OpenAI (ChatGPT), Google Gemini,
   Azure AI Foundry (API compatível com OpenAI) e qualquer endpoint OpenAI-compatível
   (Groq, OpenRouter, Ollama local, proxy da empresa…).
   Uso:   const texto = await LLM.ask({ system, messages:[{role:'user',content:'oi'}], maxTokens: 500 });
   Este arquivo é autocontido para ser reaproveitado em outros projetos (ex: o jogo 2D). */
const LLM = {
  PROVIDERS: {
    anthropic: { name: 'Anthropic (Claude)', model: 'claude-haiku-5-5', models: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'], keyHint: 'sk-ant-...', link: 'console.anthropic.com' },
    openai: { name: 'OpenAI (ChatGPT)', model: 'gpt-4o-mini', models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1', 'gpt-5-mini', 'gpt-5'], keyHint: 'sk-...', link: 'platform.openai.com' },
    gemini: { name: 'Google Gemini', model: 'gemini-2.5-flash', models: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro'], keyHint: 'AIza...', link: 'aistudio.google.com' },
    foundry: { name: 'Azure AI Foundry', model: '', models: [], keyHint: 'chave do recurso Azure', needsEndpoint: true, modelLabel: 'Nome do deployment' },
    custom: { name: 'OpenAI-compatível (outro)', model: '', models: [], keyHint: 'opcional (ex: Ollama local não precisa)', needsBase: true },
  },
  DEFAULTS: { provider: 'anthropic', keys: {}, models: {}, foundryEndpoint: '', customBase: '' },

  cfg() {
    let c; try { c = JSON.parse(localStorage.getItem('et.llm')); } catch {}
    c = Object.assign({}, this.DEFAULTS, c || {});
    c.keys = c.keys || {}; c.models = c.models || {};
    // migração: chave antiga da Anthropic
    const legacy = localStorage.getItem('et.key');
    if (legacy && !c.keys.anthropic) { c.keys.anthropic = legacy; localStorage.setItem('et.llm', JSON.stringify(c)); }
    return c;
  },
  save(c) { localStorage.setItem('et.llm', JSON.stringify(c)); },
  get provider() { return this.cfg().provider; },
  get key() { const c = this.cfg(); return c.keys[c.provider] || ''; },
  get model() { const c = this.cfg(); return c.models[c.provider] || this.PROVIDERS[c.provider].model; },
  /** Está pronto para uso? (Ollama/custom pode não ter chave.) */
  get ready() {
    const c = this.cfg(), p = this.PROVIDERS[c.provider];
    if (c.provider === 'custom') return !!c.customBase && !!this.model;
    if (c.provider === 'foundry') return !!(c.keys.foundry && c.foundryEndpoint && this.model);
    return !!c.keys[c.provider];
  },

  async ask({ system = '', messages, maxTokens = 1000 }) {
    const c = this.cfg(), prov = c.provider, key = c.keys[prov] || '', model = this.model;
    if (!this.ready) throw new Error('Configure o provedor de IA em Config.');
    let url, headers = { 'content-type': 'application/json' }, body, parse;

    if (prov === 'anthropic') {
      url = 'https://api.anthropic.com/v1/messages';
      headers['x-api-key'] = key; headers['anthropic-version'] = '2023-06-01'; headers['anthropic-dangerous-direct-browser-access'] = 'true';
      body = { model, max_tokens: maxTokens, system, messages: messages.map((m) => (m.files?.length
        ? { role: m.role, content: [...m.files.map((f) => ({ type: f.mime === 'application/pdf' ? 'document' : 'image', source: { type: 'base64', media_type: f.mime, data: f.data } })), { type: 'text', text: m.content }] }
        : { role: m.role, content: m.content })) };
      parse = (j) => (j.content || []).map((b) => b.text || '').join('');
    } else if (prov === 'gemini') {
      url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      headers['x-goog-api-key'] = key;
      body = {
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [...(m.files || []).map((f) => (f.url ? { fileData: { fileUri: f.url } } : { inlineData: { mimeType: f.mime, data: f.data } })), { text: m.content }] })),
        generationConfig: { maxOutputTokens: maxTokens + (/2\.5/.test(model) ? 1024 : 0) },
      };
      if (/2\.5-flash/.test(model)) body.generationConfig.thinkingConfig = { thinkingBudget: 0 }; // sem "pensar": mais rápido e barato
      parse = (j) => (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    } else {
      // OpenAI, Azure AI Foundry e OpenAI-compatíveis usam o mesmo formato de chat
      // anexos: imagens como image_url; PDF como "file"
      const withFiles = (m) => (m.files?.length
        ? { role: m.role, content: [{ type: 'text', text: m.content }, ...m.files.map((f) => (f.mime === 'application/pdf'
          ? { type: 'file', file: { filename: f.name || 'material.pdf', file_data: `data:${f.mime};base64,${f.data}` } }
          : { type: 'image_url', image_url: { url: `data:${f.mime};base64,${f.data}` } }))] }
        : { role: m.role, content: m.content });
      const msgs = [...(system ? [{ role: 'system', content: system }] : []), ...messages.map(withFiles)];
      const reasoning = /^(o\d|gpt-5)/.test(model);
      body = { model, messages: msgs };
      if (prov === 'openai') {
        url = 'https://api.openai.com/v1/chat/completions'; headers.Authorization = 'Bearer ' + key;
        body.max_completion_tokens = reasoning ? maxTokens * 4 + 1000 : maxTokens;
        if (reasoning) body.reasoning_effort = 'low';
      } else if (prov === 'foundry') {
        // doc oficial: {endpoint}/openai/v1/chat/completions, cabeçalho api-key, "model" = nome do deployment
        const base = c.foundryEndpoint.trim().replace(/\/+$/, '').replace(/\/openai(\/v1)?$/i, '');
        url = base + '/openai/v1/chat/completions'; headers['api-key'] = key;
        body.max_completion_tokens = reasoning ? maxTokens * 4 + 1000 : maxTokens;
      } else {
        url = c.customBase.trim().replace(/\/+$/, '') + '/chat/completions';
        if (key) headers.Authorization = 'Bearer ' + key;
        body.max_tokens = maxTokens;
      }
      parse = (j) => j.choices?.[0]?.message?.content || '';
    }

    let r;
    try { r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) }); }
    catch {
      throw new Error(prov === 'foundry' || prov === 'custom'
        ? 'Falha de rede ou CORS. Endpoints corporativos podem bloquear chamadas direto do navegador — nesse caso é preciso um proxy/backend.'
        : 'Sem conexão com a API. Verifique sua internet.');
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = j.error?.message || j.message || '';
      if (r.status === 401 || r.status === 403) throw new Error(`Chave recusada (${r.status}). ${msg}`.trim());
      if (r.status === 404) throw new Error(`Modelo/deployment ou endpoint não encontrado (404). ${msg}`.trim());
      if (r.status === 429) throw new Error('Limite de uso atingido (429). Tente em instantes.');
      throw new Error(msg || 'Erro da API: HTTP ' + r.status);
    }
    const text = parse(j);
    if (!text) throw new Error('A IA não devolveu texto. Tente de novo ou aumente o limite de tokens.');
    return text;
  },
};
