import type { Breakdown } from './analyticsReport';

// Only explicit provider domains or UTM sources count. A generic search-engine
// referrer cannot tell us whether the visitor saw an AI-generated answer.
const providers = [
  { source: 'chatgpt', label: 'ChatGPT', hosts: ['chatgpt.com', 'chat.openai.com'] },
  { source: 'gemini', label: 'Gemini', hosts: ['gemini.google.com'] },
  { source: 'perplexity', label: 'Perplexity', hosts: ['perplexity.ai'] },
  { source: 'copilot', label: 'Copilot', hosts: ['copilot.microsoft.com', 'copilot.cloud.microsoft'] },
];

export function aiReferrerSource(host: string) {
  return providers.find(provider =>
    provider.hosts.some(domain => host === domain || host.endsWith('.' + domain))
  )?.source;
}

// The report returns one row per source / medium. Preserve the raw campaign
// breakdown, but combine recognised aliases for the provider comparison.
// Visitor counts cannot be added across sessions, so we omit that metric.
export function aiReferralSummary(sources: Breakdown[] = []) {
  return providers.map(({ source, label }) => {
    const result = { name: label, sessions: 0, requests: 0, confirmed: 0 };
    for (const row of sources) {
      const tag = row.name.split(' / ', 1)[0].toLowerCase();
      if (tag !== source && aiReferrerSource(tag) !== source) continue;
      result.sessions += row.sessions;
      result.requests += row.requests;
      result.confirmed += row.confirmed;
    }
    return result;
  });
}
