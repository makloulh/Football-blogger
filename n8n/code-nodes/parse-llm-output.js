// n8n Code node — parse the LLM output safely
// Place this Code node right after the LLM node.
// Strips stray code fences, parses safely, handles the "skip" case,
// and fails loudly if something is off (so a bad run never silently publishes garbage).

const raw = $input.first().json;

// Adjust to your LLM node's output field (text / output / content):
let text = raw.text ?? raw.output ?? raw.content ?? '';

text = String(text).trim()
  .replace(/^```(?:json)?/i, '')
  .replace(/```$/, '')
  .trim();

let post;
try {
  post = JSON.parse(text);
} catch (e) {
  throw new Error('LLM did not return valid JSON: ' + e.message + ' | got: ' + text.slice(0, 200));
}

if (post.status === 'skip') {
  return []; // nothing suitable — stop this branch cleanly
}

if (!post.title || !post.content) {
  throw new Error('Missing title or content in LLM output');
}

return [{ json: post }];
