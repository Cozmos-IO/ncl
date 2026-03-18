/**
 * Convenience builders for Notion property values.
 * Use these when constructing --json payloads programmatically.
 */

export function title(text) {
  return { title: [{ type: 'text', text: { content: text } }] };
}

export function richText(text) {
  return { rich_text: [{ type: 'text', text: { content: text } }] };
}

export function select(name) {
  return { select: { name } };
}

export function multiSelect(...names) {
  return { multi_select: names.map(name => ({ name })) };
}

export function number(value) {
  return { number: value };
}

export function checkbox(checked) {
  return { checkbox: checked };
}

export function url(href) {
  return { url: href };
}

export function email(addr) {
  return { email: addr };
}

export function date(start, end = null) {
  const d = { start };
  if (end) d.end = end;
  return { date: d };
}

export function relation(...ids) {
  return { relation: ids.map(id => ({ id })) };
}
