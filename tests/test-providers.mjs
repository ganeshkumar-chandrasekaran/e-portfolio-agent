// tests/test-providers.mjs
// Checks that the same agent loop works with Gemini, OpenAI and Claude request/response formats,
// using scripted fake APIs (no keys, no network).  Run:  node tests/test-providers.mjs
import { runAgent } from '../agent.js';
import { createToolbox, toolDeclarations, normalizeLinkedIn } from '../tools.js';
import { toJsonSchema } from '../providers.js';

let failures = 0;
function check(condition, message) {
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${message}`);
  if (!condition) failures += 1;
}

// ---------- Schema conversion ----------
const converted = toJsonSchema(toolDeclarations.find((tool) => tool.name === 'build_portfolio').parameters);
check(converted.type === 'object' && converted.properties.projects.type === 'array' && converted.properties.projects.items.type === 'object'
  && converted.properties.projects.items.properties.title.type === 'string', 'Gemini schema → JSON Schema (nested types lowercased)');
check(JSON.stringify(converted.required) === JSON.stringify(['name', 'headline', 'about', 'projects']), '"required" list kept unchanged');

// ---------- Scripted fakes: turn 1 → read_resume, turn 2 → compute_skill_stats, turn 3 → final answer ----------
const resume = { source: 'resume.txt', text: 'A. Patel, Software Engineer. Skills: Python, Angular. 2018 - 2025. a.patel@example.com' };
const skills = ['Python', 'Angular'];

const fakes = {
  gemini(turn) {
    const parts = turn === 1 ? [{ text: 'Thought: read it.' }, { functionCall: { name: 'read_resume', args: {} } }]
      : turn === 2 ? [{ text: 'Thought: stats.' }, { functionCall: { name: 'compute_skill_stats', args: { resume_skills: skills } } }]
        : [{ text: 'Done (gemini).' }];
    return { candidates: [{ content: { role: 'model', parts } }] };
  },
  openai(turn) {
    const output = turn === 1 ? [{ type: 'reasoning', id: 'rs_1', summary: [{ type: 'summary_text', text: 'Need the resume first.' }] },
      { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: 'Thought: read it.' }] },
      { type: 'function_call', id: 'fc_1', call_id: 'call_1', name: 'read_resume', arguments: '{}' }]
      : turn === 2 ? [{ type: 'function_call', id: 'fc_2', call_id: 'call_2', name: 'compute_skill_stats', arguments: JSON.stringify({ resume_skills: skills }) }]
        : [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: 'Done (openai).' }] }];
    return { output };
  },
  anthropic(turn) {
    const content = turn === 1 ? [{ type: 'text', text: 'Thought: read it.' }, { type: 'tool_use', id: 'toolu_1', name: 'read_resume', input: {} }]
      : turn === 2 ? [{ type: 'tool_use', id: 'toolu_2', name: 'compute_skill_stats', input: { resume_skills: skills } }]
        : [{ type: 'text', text: 'Done (anthropic).' }];
    return { content, stop_reason: turn < 3 ? 'tool_use' : 'end_turn' };
  }
};

for (const provider of ['gemini', 'openai', 'anthropic']) {
  const requests = [];
  const fetchImpl = async (url, init) => {
    requests.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    return new Response(JSON.stringify(fakes[provider](requests.length)), { status: 200 });
  };
  const toolbox = createToolbox({ getResume: async () => resume, askUserToPickRepos: async () => [], onPortfolioBuilt: async () => {} });
  const events = [];
  const result = await runAgent({ provider, apiKey: 'test-key', model: 'test-model', userQuery: 'Build from my resume.', toolbox, onEvent: (event) => events.push(event), fetchImpl });

  const tools = events.filter((event) => event.type === 'tool_call').map((event) => event.name).join(' → ');
  check(result.final === `Done (${provider}).` && tools === 'read_resume → compute_skill_stats', `${provider}: loop ran ${tools} → final answer`);
  check(events.filter((event) => event.type === 'tool_error').length === 0, `${provider}: no tool errors`);
  check(toolbox.state.stats.resume_skills_without_code.length === 2, `${provider}: tool results reached the tools (stats computed)`);

  const last = requests[2].body;
  if (provider === 'gemini') {
    check(requests[0].url.includes('/models/test-model:generateContent') && requests[0].headers['x-goog-api-key'] === 'test-key', 'gemini: endpoint and key header');
    check(last.contents.length === 5 && last.contents[2].parts[0].functionResponse.name === 'read_resume', 'gemini: 3rd call carries all 5 messages incl. functionResponse');
  }
  if (provider === 'openai') {
    check(requests[0].url.endsWith('/v1/responses') && requests[0].headers.Authorization === 'Bearer test-key', 'openai: Responses endpoint and Bearer key');
    check(requests[0].body.tools[0].type === 'function' && requests[0].body.tools[0].parameters.type === 'object', 'openai: tools sent as JSON Schema functions');
    const outputs = last.input.filter((item) => item.type === 'function_call_output').map((item) => item.call_id);
    check(JSON.stringify(outputs) === '["call_1","call_2"]' && last.input.some((item) => item.type === 'reasoning'), 'openai: 3rd call carries both tool outputs (by call_id) and earlier items');
    check(events.some((event) => event.type === 'thinking' && /resume first/.test(event.text)), 'openai: reasoning summary shown as thinking');
  }
  if (provider === 'anthropic') {
    check(requests[0].headers['anthropic-dangerous-direct-browser-access'] === 'true' && requests[0].headers['x-api-key'] === 'test-key', 'anthropic: browser-access and key headers');
    check(requests[0].body.tools[0].input_schema.type === 'object' && requests[0].body.max_tokens > 0, 'anthropic: tools with input_schema, max_tokens set');
    const toolResults = last.messages.filter((message) => Array.isArray(message.content)).flatMap((message) => message.content).filter((block) => block.type === 'tool_result').map((block) => block.tool_use_id);
    check(last.messages.length === 5 && JSON.stringify(toolResults) === '["toolu_1","toolu_2"]', 'anthropic: 3rd call carries all 5 messages incl. tool_results');
  }
}

// ---------- LinkedIn ----------
check(normalizeLinkedIn('jane-doe') === 'https://www.linkedin.com/in/jane-doe/'
  && normalizeLinkedIn('https://www.linkedin.com/in/jane-doe/?trk=x') === 'https://www.linkedin.com/in/jane-doe/', 'LinkedIn ID or URL → canonical profile URL');
try { normalizeLinkedIn('not a profile!'); check(false, 'bad LinkedIn rejected'); } catch (error) { check(/doesn't look like a LinkedIn profile/.test(error.message), 'bad LinkedIn rejected with a helpful message'); }

{
  const exportText = 'Contact\nme@example.com\nTop Skills\nAngular\nPython\nSummary\nBuilds privacy-first apps.\nExperience\nExample Health\nSenior Engineer\nJune 2019 - Present\nPage 1 of 2\nEducation\nExample University\nB.E. Computer Science';
  const withPdf = createToolbox({ linkedinUrl: 'https://www.linkedin.com/in/jane-doe/', getLinkedInExport: async () => ({ source: 'Profile.pdf', text: exportText }), getResume: async () => null, askUserToPickRepos: async () => [], onPortfolioBuilt: async () => {} });
  const result = await withPdf.run('read_linkedin_profile', {});
  check(result.sections.experience.includes('Senior Engineer') && result.sections.top_skills === 'Angular\nPython' && !result.sections.experience.includes('Page 1'), 'read_linkedin_profile splits the export into sections');
  const linkOnly = createToolbox({ linkedinUrl: 'https://www.linkedin.com/in/jane-doe/', getLinkedInExport: async () => null, getResume: async () => null, askUserToPickRepos: async () => [], onPortfolioBuilt: async () => {} });
  check(/Save to PDF/.test((await linkOnly.run('read_linkedin_profile', {})).note), 'read_linkedin_profile without PDF explains that only the link is available');
  const notLinkedIn = createToolbox({ getLinkedInExport: async () => ({ source: 'cv.pdf', text: 'Jane Doe, engineer with many years of experience building things.' }), getResume: async () => null, askUserToPickRepos: async () => [], onPortfolioBuilt: async () => {} });
  try { await notLinkedIn.run('read_linkedin_profile', {}); check(false, 'non-LinkedIn PDF rejected'); } catch (error) { check(/doesn't look like a LinkedIn/.test(error.message), 'non-LinkedIn PDF rejected with a helpful message'); }
}

// ---------- Error messages ----------
const failing = (status, message) => async () => new Response(JSON.stringify({ error: { message } }), { status });
const toolbox = createToolbox({ getResume: async () => null, askUserToPickRepos: async () => [], onPortfolioBuilt: async () => {} });
for (const [provider, status, message, pattern] of [
  ['openai', 401, 'Incorrect API key provided', /rejected the API key/],
  ['anthropic', 404, 'model: claude-x not found', /model "m" was not found/],
  ['gemini', 429, 'You exceeded your current quota, please check your plan and billing details', /no quota left/],
  ['openai', 429, 'Rate limit reached for requests', /rate limit reached/]
]) {
  try {
    await runAgent({ provider, apiKey: 'k', model: 'm', userQuery: 'x', toolbox, onEvent: () => {}, fetchImpl: failing(status, message) });
    check(false, `${provider} ${status} error`);
  } catch (error) {
    check(pattern.test(error.message), `${provider} ${status} → "${error.message}"`);
  }
}

console.log(failures ? `\n${failures} FAILED` : '\nAll provider checks passed');
process.exit(failures ? 1 : 0);
