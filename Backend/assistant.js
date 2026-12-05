const ASSISTANT_INSTRUCTIONS = `You are MediCare+'s AI assistant. Help with the app, appointment booking, hospital services, and general health education in plain language. You are not a doctor and must not diagnose conditions, recommend a treatment or medication, interpret test results, or claim to replace a licensed professional. For personal symptoms or medical decisions, encourage the user to contact a qualified clinician. If the user describes a possible emergency, advise them to contact local emergency services now. Do not ask for or repeat identifying or sensitive health information. Keep replies concise, empathetic, and clear about uncertainty.`;

function parseModelList(value, fallback) {
  return (value || fallback)
    .split(',')
    .map((model) => model.trim())
    .filter((model) => /^[a-z0-9._-]+$/i.test(model));
}

function getConfiguredAssistantModels() {
  const models = [];
  if (process.env.OPENAI_API_KEY) {
    for (const name of parseModelList(process.env.OPENAI_MODELS, 'gpt-6.2-sol,gpt-6-luna')) {
      models.push({ id: `openai:${name}`, provider: 'openai', name, label: `OpenAI: ${name}` });
    }
  }
  if (process.env.GEMINI_API_KEY) {
    for (const name of parseModelList(process.env.GEMINI_MODELS, 'gemini-3.8-flash,gemini-3.5-flash-lite')) {
      models.push({ id: `gemini:${name}`, provider: 'gemini', name, label: `Google Gemini: ${name}` });
    }
  }
  return models;
}

async function requestProvider(url, options) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error('AI provider request failed');
      error.status = response.status;
      throw error;
    }
    return body;
  } finally {
    clearTimeout(timeout);
  }
}

async function generateAssistantResponse(modelId, messages) {
  const model = getConfiguredAssistantModels().find((item) => item.id === modelId);
  if (!model) throw new Error('Selected AI model is not configured');

  if (model.provider === 'openai') {
    const response = await requestProvider('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model.name,
        instructions: ASSISTANT_INSTRUCTIONS,
        input: messages.map(({ role, content }) => ({ role, content })),
        max_output_tokens: 700,
        store: false
      })
    });
    const content = (response.output || [])
      .filter((item) => item.type === 'message')
      .flatMap((item) => item.content || []);
    const text = content
      .filter((item) => item.type === 'output_text' || item.type === 'refusal')
      .map((item) => item.text || item.refusal || '')
      .join('\n')
      .trim();
    if (!text) throw new Error('AI provider returned an empty response');
    return text;
  }

  const response = await requestProvider('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'x-goog-api-key': process.env.GEMINI_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: model.name,
      system_instruction: ASSISTANT_INSTRUCTIONS,
      input: messages.map(({ role, content }) => `${role === 'assistant' ? 'Assistant' : 'Patient'}: ${content}`).join('\n\n'),
      store: false,
      stream: false,
      generation_config: { max_output_tokens: 700, thinking_level: 'low' }
    })
  });
  const text = (response.steps || [])
    .filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content || [])
    .filter((part) => part.type === 'text')
    .map((part) => part.text || '')
    .join('\n')
    .trim();
  if (!text) throw new Error('AI provider returned an empty response');
  return text;
}

module.exports = { getConfiguredAssistantModels, generateAssistantResponse };
