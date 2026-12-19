const TOKEN = /\{(B|XL|CP)\[([^\]]+)\]\}/g;

export function resolveValue(raw, context) {
  if (raw == null) return "";
  return String(raw).replace(TOKEN, (_, kind, name) => {
    if (kind === "B") return context.buffers[name] ?? "";
    if (kind === "XL") return context.instance[name] ?? "";
    if (kind === "CP") return context.config[name] ?? "";
    return "";
  });
}

function normalize(value) {
  return String(value).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

export function valuesMatch(actual, expected) {
  const source = String(expected);
  if (source.startsWith("{REGEX[") && source.endsWith("]}")) {
    const pattern = source.slice(7, -2);
    return new RegExp(pattern).test(normalize(actual));
  }
  return normalize(actual) === normalize(source);
}
