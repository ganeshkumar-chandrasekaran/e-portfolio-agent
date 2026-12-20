// tests/test-agent.mjs
// Runs the real tools (live GitHub API) and the real agent loop, with a scripted fake Gemini.
// No API key needed.  Run:  node tests/test-agent.mjs [github-username]
import { mkdirSync, writeFileSync } from 'node:fs';
import { createToolbox } from '../tools.js';
import { runAgent } from '../agent.js';
import { eventsToMarkdown } from '../log.js';

const username = process.argv[2] || 'ganeshkumar-chandrasekaran';
let failures = 0;
function check(condition, message) {
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${message}`);
  if (!condition) failures += 1;
}

const resume = {
  source: 'sample-resume.txt',
  text: `Jane Doe — Senior Front-end Engineer
jane.doe@example.com · https://www.linkedin.com/in/jane-doe
Experience: Front-end Engineer, Acme Health (2019 - Present). Built Angular 20 component library.
Skills: Python, TypeScript, Angular, TensorFlow
Education: B.E. Computer Science, 2012 - 2016`
};

// ---------- 1. Error messages ----------
{
  const toolbox = createToolbox({ getResume: async () => null, askUserToPickRepos: async () => [], onPortfolioBuilt: async () => {} });
  const expectError = async (name, args, pattern, label) => {
    try { await toolbox.run(name, args); check(false, label); }
    catch (error) { check(pattern.test(error.message), `${label} → "${error.message}"`); }
  };
  await expectError('fetch_github_profile', { username: 'not a user!' }, /not a valid GitHub username/, 'invalid username');
  await expectError('fetch_github_profile', { username: 'zz-no-such-user-9x7q2-abc' }, /was not found/, 'unknown user');
  await expectError('ask_user_to_select_repos', { suggested: [], message: '' }, /fetch_github_profile first/, 'picker before profile');
  await expectError('get_repo_details', { repo: 'x' }, /fetch_github_profile first/, 'details before profile');
  await expectError('compute_skill_stats', {}, /get_repo_details/, 'stats with no data');
  await expectError('read_resume', {}, /No resume was provided/, 'no resume');
  await expectError('build_portfolio', { name: 'A', projects: [{}] }, /headline" is missing.*projects\[0\]\.title/, 'build with missing fields');
  await expectError('send_email', {}, /Unknown tool/, 'unknown tool');
}

// ---------- 2. Full agent loop with a scripted fake Gemini ----------
let built = null;
const toolbox = createToolbox({
  getResume: async () => resume,
  askUserToPickRepos: async ({ repos, suggested }) => {
    console.log(`      [picker] ${repos.length} repos shown, suggested: ${suggested.join(', ')}`);
    return suggested; // the "user" accepts the suggestion
  },
  onPortfolioBuilt: async (html, fileName) => { built = { html, fileName }; }
});

// Reads the last tool result of a given name from the conversation history.
function lastResult(contents, name) {
  for (let index = contents.length - 1; index >= 0; index -= 1) {
    const part = contents[index].parts.find((p) => p.functionResponse?.name === name);
    if (part) return part.functionResponse.response;
  }
  return null;
}
const historySizes = [];
const call = (name, args, thought) => ({ parts: [{ text: `Thought: ${thought}` }, { functionCall: { name, args } }] });

const fakeGemini = async (url, request) => {
  const { contents } = JSON.parse(request.body);
  historySizes.push(contents.length);
  const turn = historySizes.length;
  let content;

  if (turn === 1) content = call('fetch_github_profile', { username }, 'Get the profile and repo list.');
  else if (turn === 2) {
    const profile = lastResult(contents, 'fetch_github_profile');
    if (profile.error) {
      console.log(`SKIP  live GitHub part: ${profile.error}`);
      process.exit(failures ? 1 : 0);
    }
    const suggested = profile.repos.filter((repo) => repo.description).map((repo) => repo.name);
    content = call('ask_user_to_select_repos', { suggested, message: 'These have descriptions and recent pushes.' }, 'Let the user choose.');
  } else if (turn === 3) {
    const { selected } = lastResult(contents, 'ask_user_to_select_repos');
    content = { parts: [{ text: 'Thought: Fetch details for each selected repo.' }, ...selected.map((repo) => ({ functionCall: { name: 'get_repo_details', args: { repo } } }))] };
  } else if (turn === 4) content = call('read_resume', {}, 'A resume was provided.');
  else if (turn === 5) content = call('compute_skill_stats', { resume_skills: ['Python', 'TypeScript', 'Angular', 'TensorFlow'] }, 'Compute exact language shares.');
  else if (turn === 6) {
    const profile = lastResult(contents, 'fetch_github_profile');
    const details = contents.flatMap((c) => c.parts).filter((p) => p.functionResponse?.name === 'get_repo_details').map((p) => p.functionResponse.response);
    content = call('build_portfolio', {
      name: profile.name,
      headline: 'Front-end & AI Engineer',
      about: profile.bio || 'Engineer building AI tools and front-end systems.',
      skills: ['Python', 'TypeScript', 'Angular'],
      projects: details.map((repo) => ({ title: repo.name, category: Object.keys(repo.language_bytes)[0] === 'Python' ? 'AI / ML & data' : 'Web & tools', description: repo.description || repo.readme_excerpt.slice(0, 160), tech: Object.keys(repo.language_bytes), url: repo.url })),
      experience: [{ role: 'Front-end Engineer', organization: 'Acme Health', period: '2019 - Present', summary: 'Built an Angular 20 component library.' }],
      education: [{ degree: 'B.E. Computer Science', period: '2012 - 2016' }],
      links: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/in/jane-doe' }]
    }, 'Everything is gathered; build the page.');
  } else {
    const stats = lastResult(contents, 'compute_skill_stats');
    content = { parts: [{ text: `Portfolio built with ${stats.repos_analysed} repos. Top language: ${stats.languages[0]?.language} (${stats.languages[0]?.percent}%).` }] };
  }
  return new Response(JSON.stringify({ candidates: [{ content: { role: 'model', ...content } }] }), { status: 200 });
};

const events = [];
const result = await runAgent({ apiKey: 'test', model: 'fake', userQuery: `Build my e-portfolio.\nGitHub username: ${username}\nResume provided: yes`, toolbox, onEvent: (e) => events.push(e), fetchImpl: fakeGemini });

const toolOrder = events.filter((e) => e.type === 'tool_call').map((e) => e.name);
console.log('      tools used:', toolOrder.join(' → '));
console.log('      history sent per LLM call:', historySizes.join(', '));
check(historySizes.every((size, index) => index === 0 || size > historySizes[index - 1]), 'each LLM call carries the whole, growing history');
check(toolOrder[0] === 'fetch_github_profile' && toolOrder[1] === 'ask_user_to_select_repos', 'profile, then user picks repos');
check(events.filter((e) => e.type === 'tool_error').length === 0, `no tool errors (${events.filter((e) => e.type === 'tool_error').map((e) => e.error).join(' | ')})`);
const stats = toolbox.state.stats;
const percentSum = stats.languages.reduce((sum, entry) => sum + entry.percent, 0);
check(Math.abs(percentSum - 100) < 0.6, `language % adds up to ~100 (${percentSum.toFixed(1)})`);
console.log('      stats:', JSON.stringify({ languages: stats.languages.slice(0, 4), months_active: stats.months_active, backed: stats.resume_skills_backed_by_code, without: stats.resume_skills_without_code }));
check(built && built.html.includes('<h1>') && built.html.includes('bar-row'), `portfolio HTML built: ${built?.fileName}`);
check(built.html.includes('class="areas"') && built.html.includes('Skills &amp; Tools Covered'), 'projects listed with areas and skill pills');
check(/^Portfolio built/.test(result.final), `final answer: "${result.final}"`);

mkdirSync(new URL('./output/', import.meta.url), { recursive: true });
writeFileSync(new URL(`./output/${built.fileName}`, import.meta.url), built.html);
writeFileSync(new URL('./output/sample-log-fake-llm.md', import.meta.url), eventsToMarkdown(events, { model: 'scripted fake (test)' }));

console.log(failures ? `\n${failures} FAILED` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
