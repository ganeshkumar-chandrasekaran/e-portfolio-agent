// agent.js
// The agent loop: call the LLM, run the tools it asks for, send the results back, repeat.
// Every call sends the WHOLE conversation so far:
//   Query → LLM response → tool call → tool result → LLM response → tool call → tool result → ... → final answer
// Works with Gemini, OpenAI and Claude (see providers.js). No browser-specific code, so it can be tested with Node.
import { createProvider } from './providers.js';

export const SYSTEM_PROMPT = `You are Portfolio Agent. You build a personal e-portfolio web page from a person's GitHub projects, resume and/or LinkedIn profile export.

Work step by step with the tools:
1. If a GitHub username is given, call fetch_github_profile.
2. Then ALWAYS call ask_user_to_select_repos. Suggest EVERY substantial repo, across all areas (web, AI/ML, data, tools, coursework…); leave out only empty, placeholder or trivial ones. Never skip this step.
3. Call get_repo_details once for EACH repo the user selected.
4. If the user says a resume was provided, call read_resume. If a LinkedIn PDF was provided, call read_linkedin_profile and use its summary, experience, education, skills and certifications.
5. Call compute_skill_stats (pass skills you found in the resume as resume_skills). Never calculate percentages, totals or durations yourself.
6. Call build_portfolio (the LinkedIn link, GitHub link, avatar, project dates and language percentages are added to the page automatically). Represent the person's FULL range of work: include every selected repo as a project and give each a short "category" (e.g. "Web development", "AI / ML", "Data analysis", "Tools & automation") so the page groups them. Do not favour one area unless the user asks. Use only facts from tool results: never invent employers, dates, degrees, metrics or links.
7. Finish with a short summary (3-5 lines) of what the portfolio contains, quoting the computed numbers.

Before every tool call, write ONE short sentence that starts with "Thought:" saying why you are calling it.
If a tool returns an error, read the message, fix the arguments or follow its advice, and continue.`;

/**
 * Runs the agent until the LLM answers without asking for a tool.
 * @param {object} options
 * @param {'gemini'|'openai'|'anthropic'} [options.provider]  default 'gemini'
 * @param {string} options.apiKey
 * @param {string} options.model
 * @param {string} options.userQuery
 * @param {{declarations: object[], run: (name: string, args: object) => Promise<object>}} options.toolbox
 * @param {(event: object) => void} options.onEvent  receives every step for the UI and the logs
 * @param {number} [options.maxSteps]
 * @param {typeof fetch} [options.fetchImpl]
 * @param {() => boolean} [options.shouldStop]
 */
export async function runAgent(options) {
  const { apiKey, model, userQuery, toolbox, onEvent } = options;
  const provider = options.provider || 'gemini';
  const maxSteps = options.maxSteps || 15;
  const shouldStop = options.shouldStop || (() => false);

  const llm = createProvider({
    provider, apiKey, model,
    systemPrompt: SYSTEM_PROMPT,
    toolDeclarations: toolbox.declarations,
    fetchImpl: options.fetchImpl || fetch
  });

  // Provider-neutral history; every LLM call receives all of it.
  const history = [{ role: 'user', text: userQuery }];
  onEvent({ type: 'query', text: userQuery, provider, model });

  for (let step = 1; step <= maxSteps; step += 1) {
    if (shouldStop()) {
      onEvent({ type: 'stopped', step });
      return { final: null, history, stopped: true };
    }

    onEvent({ type: 'llm_call', step, messagesSent: history.length });
    const reply = await llm.call(history);
    history.push({ role: 'assistant', text: reply.text, thinking: reply.thinking, toolCalls: reply.toolCalls, raw: reply.raw });

    for (const thought of reply.thinking) onEvent({ type: 'thinking', step, text: thought });

    if (reply.toolCalls.length === 0) {
      onEvent({ type: 'final', step, text: reply.text });
      return { final: reply.text, history, stopped: false };
    }

    // Text next to a tool call is the model's reasoning for that call.
    if (reply.text) onEvent({ type: 'reasoning', step, text: reply.text });

    const results = [];
    for (const call of reply.toolCalls) {
      onEvent({ type: 'tool_call', step, name: call.name, args: call.args });
      let result;
      try {
        result = await toolbox.run(call.name, call.args);
        onEvent({ type: 'tool_result', step, name: call.name, result });
      } catch (error) {
        result = { error: error.message };
        onEvent({ type: 'tool_error', step, name: call.name, error: error.message });
      }
      results.push({ id: call.id, name: call.name, result });
    }
    history.push({ role: 'tool', results });
  }

  onEvent({ type: 'max_steps', step: maxSteps });
  throw new Error(`Stopped after ${maxSteps} LLM calls without a final answer.`);
}
