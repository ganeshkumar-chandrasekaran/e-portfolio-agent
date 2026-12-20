// log.js
// Turns the agent's events into a Markdown log you can paste into the GitHub repo.

function block(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  return '```json\n' + text + '\n```';
}

export function eventsToMarkdown(events, meta = {}) {
  const lines = [`# Portfolio Agent log`, ``, `- Date: ${meta.date || new Date().toISOString()}`, `- Provider: ${meta.provider || ''}`, `- Model: ${meta.model || ''}`, ``];
  const toolsUsed = [];

  for (const event of events) {
    switch (event.type) {
      case 'query':
        lines.push(`## Query`, ``, event.text, ``);
        break;
      case 'llm_call':
        lines.push(`### LLM call ${event.step} (sending ${event.messagesSent} messages of history)`, ``);
        break;
      case 'thinking':
        lines.push(`**Thinking (model summary):** ${event.text}`, ``);
        break;
      case 'reasoning':
        lines.push(`**LLM:** ${event.text}`, ``);
        break;
      case 'tool_call':
        toolsUsed.push(event.name);
        lines.push(`**Tool call:** \`${event.name}\``, ``, block(event.args), ``);
        break;
      case 'tool_result':
        lines.push(`**Tool result:** \`${event.name}\``, ``, block(event.result), ``);
        break;
      case 'tool_error':
        lines.push(`**Tool error:** \`${event.name}\`: ${event.error}`, ``);
        break;
      case 'user_choice':
        lines.push(`**User selected:** ${event.selected.join(', ') || '(none)'}`, ``);
        break;
      case 'final':
        lines.push(`## Final answer`, ``, event.text, ``);
        break;
      case 'error':
        lines.push(`## Error`, ``, event.text, ``);
        break;
      default:
        break;
    }
  }

  lines.push(`## Tools used (in order)`, ``, toolsUsed.map((name, index) => `${index + 1}. ${name}`).join('\n') || '(none)', ``);
  return lines.join('\n');
}
