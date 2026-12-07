// Helpers for Atlassian Document Format (ADF), the JSON format Jira uses for comments.

// Turn an ADF comment body (or a plain string) into plain text.
export function adfToText(node) {
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).join('');

  let out = '';
  if (node.type === 'text') out += node.text || '';
  else if (node.type === 'hardBreak') out += '\n';
  else if (node.type === 'mention') out += node.attrs?.text || '';
  else if (node.type === 'inlineCard') out += node.attrs?.url || '';

  if (node.content) out += adfToText(node.content);

  const blockTypes = ['paragraph', 'heading', 'listItem', 'blockquote', 'codeBlock'];
  if (blockTypes.includes(node.type)) out += '\n';
  return out;
}

// Build a simple ADF comment: a bold title line followed by plain lines.
export function buildAdf(title, lines) {
  const content = [
    {
      type: 'paragraph',
      content: [{ type: 'text', text: title, marks: [{ type: 'strong' }] }],
    },
  ];
  for (const line of lines) {
    const text = String(line ?? '').trim();
    if (!text) continue; // ADF rejects empty text nodes
    content.push({ type: 'paragraph', content: [{ type: 'text', text }] });
  }
  return { type: 'doc', version: 1, content };
}
