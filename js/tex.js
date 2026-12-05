// tex.js - KaTeX helpers. Symbols and slots are marked with \htmlClass so the engine can light them up.
export function sym(k, tex) { return `\\htmlClass{sym sym-${k}}{${tex}}`; }
// A slot: a number that will land in the formula. kind = 'given' | 'res'
export function slot(k, tex, kind = 'given') { return `\\htmlClass{slot ${kind} slot-${k}}{${tex}}`; }
export function render(el, tex, display = true) {
  if (!window.katex) { el.textContent = tex; return; }
  try {
    window.katex.render(tex, el, { displayMode: display, throwOnError: false, trust: true, strict: false, output: 'html' });
  } catch (e) { el.textContent = tex; }
}
export function inline(tex) {
  if (!window.katex) return tex;
  try { return window.katex.renderToString(tex, { displayMode: false, throwOnError: false, trust: true, strict: false, output: 'html' }); } catch (e) { return tex; }
}
// Text with $...$ inline math
export function display(tex) {
  if (!window.katex) return tex;
  try { return window.katex.renderToString(tex, { displayMode: true, throwOnError: false, trust: true, strict: false, output: 'html' }); } catch (e) { return tex; }
}
// Text with $...$ inline math and $$...$$ display math (a line of its own, for cases and long expressions)
export function rich(s) {
  if (s == null) return '';
  const html = String(s).split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g).map(p => p.startsWith('$$') && p.endsWith('$$') && p.length > 4 ? display(p.slice(2, -2)) : p.startsWith('$') && p.endsWith('$') && p.length > 2 ? inline(p.slice(1, -1)) : esc(p)).join('');
  return html.replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');
}
export function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
// Substitute {{k}} tokens in a step tex with slot markup using a value map {k: {tex, kind}}
export function fill(tex, values) {
  return tex.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    const v = values[k]; if (!v) return `\\textcolor{red}{?${k}}`;
    return slot(k, v.tex, v.kind);
  });
}
