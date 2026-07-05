const SECTION_HEADER_PATTERN = /^\s*\[([^\]\r\n]+)\]\s*$/;
const MODEL_PROVIDER_PATTERN = /^\s*model_provider\s*=\s*(["'])([^"'\r\n]+)\1\s*(?:#.*)?$/;
const BASE_URL_PATTERN =
  /^\s*base_url\s*=\s*(?:"((?:\\.|[^"\\\r\n])*)"|'([^'\r\n]*)')\s*(?:#.*)?$/;

interface TomlSectionRange {
  bodyStartIndex: number;
  bodyEndIndex: number;
}

function normalizeTomlText(configText: string): string {
  return configText.replace(/\r\n?/g, '\n');
}

function finalizeTomlText(lines: string[]): string {
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '');
}

function escapeTomlBasicString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function unescapeTomlBasicString(value: string): string {
  try {
    return JSON.parse(`"${value}"`) as string;
  } catch {
    return value;
  }
}

function getRootModelProvider(lines: string[]): string | null {
  const firstSectionIndex = lines.findIndex((line) => SECTION_HEADER_PATTERN.test(line));
  const rootEndIndex = firstSectionIndex === -1 ? lines.length : firstSectionIndex;

  for (let index = 0; index < rootEndIndex; index += 1) {
    const match = lines[index].match(MODEL_PROVIDER_PATTERN);
    if (match?.[2]?.trim()) {
      return match[2].trim();
    }
  }

  return null;
}

function getRootInsertIndex(lines: string[]): number {
  const firstSectionIndex = lines.findIndex((line) => SECTION_HEADER_PATTERN.test(line));
  return firstSectionIndex === -1 ? lines.length : firstSectionIndex;
}

function getSectionRange(lines: string[], sectionName: string): TomlSectionRange | null {
  let bodyStartIndex = -1;

  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(SECTION_HEADER_PATTERN);
    if (!match) continue;

    if (bodyStartIndex === -1) {
      if (match[1] === sectionName) {
        bodyStartIndex = index + 1;
      }
      continue;
    }

    return { bodyStartIndex, bodyEndIndex: index };
  }

  if (bodyStartIndex === -1) {
    return null;
  }

  return { bodyStartIndex, bodyEndIndex: lines.length };
}

function getSectionInsertIndex(lines: string[], sectionRange: TomlSectionRange): number {
  let insertIndex = sectionRange.bodyEndIndex;
  while (insertIndex > sectionRange.bodyStartIndex && lines[insertIndex - 1].trim() === '') {
    insertIndex -= 1;
  }
  return insertIndex;
}

function getTargetProviderId(configText: string, providerId: string): string | null {
  const lines = normalizeTomlText(configText).split('\n');
  const rootProvider = getRootModelProvider(lines);
  const explicitProviderId = providerId.trim();

  if (rootProvider) {
    return rootProvider;
  }

  if (explicitProviderId) {
    return explicitProviderId;
  }

  return null;
}

function findBaseUrlLineIndexes(
  lines: string[],
  startIndex: number,
  endIndex: number,
): Array<{ index: number; value: string }> {
  const matches: Array<{ index: number; value: string }> = [];

  for (let index = startIndex; index < endIndex; index += 1) {
    const match = lines[index].match(BASE_URL_PATTERN);
    if (!match) continue;

    const value = match[1] !== undefined ? unescapeTomlBasicString(match[1]) : match[2];
    matches.push({ index, value });
  }

  return matches;
}

export function extractCodexBaseUrl(configText: string, providerId: string): string {
  const normalizedText = normalizeTomlText(configText);
  if (!normalizedText.trim()) {
    return '';
  }

  const lines = normalizedText.split('\n');
  const targetProviderId = getTargetProviderId(normalizedText, providerId);
  if (targetProviderId) {
    const sectionRange = getSectionRange(lines, `model_providers.${targetProviderId}`);
    if (sectionRange) {
      return (
        findBaseUrlLineIndexes(
          lines,
          sectionRange.bodyStartIndex,
          sectionRange.bodyEndIndex,
        )[0]?.value ?? ''
      );
    }
  }

  // 兼容旧配置中把 base_url 放在根区的写法，只用于展示已有配置。
  const rootEndIndex = getRootInsertIndex(lines);
  return findBaseUrlLineIndexes(lines, 0, rootEndIndex)[0]?.value ?? '';
}

export function setCodexBaseUrl(configText: string, providerId: string, baseUrl: string): string {
  const normalizedText = normalizeTomlText(configText);
  const lines = normalizedText.trim() ? normalizedText.split('\n') : [];
  const targetProviderId = getTargetProviderId(normalizedText, providerId);

  if (!targetProviderId) {
    return normalizedText;
  }

  const targetSectionName = `model_providers.${targetProviderId}`;
  let sectionRange = getSectionRange(lines, targetSectionName);

  if (!getRootModelProvider(lines)) {
    const rootInsertIndex = getRootInsertIndex(lines);
    lines.splice(rootInsertIndex, 0, `model_provider = "${escapeTomlBasicString(targetProviderId)}"`);
    sectionRange = getSectionRange(lines, targetSectionName);
  }

  if (!sectionRange) {
    if (lines.length > 0 && lines[lines.length - 1].trim() !== '') {
      lines.push('');
    }
    lines.push(`[${targetSectionName}]`);
    sectionRange = { bodyStartIndex: lines.length, bodyEndIndex: lines.length };
  }

  const matches = findBaseUrlLineIndexes(
    lines,
    sectionRange.bodyStartIndex,
    sectionRange.bodyEndIndex,
  );
  const trimmedBaseUrl = baseUrl.trim();

  if (!trimmedBaseUrl) {
    for (const match of [...matches].reverse()) {
      lines.splice(match.index, 1);
    }
    return finalizeTomlText(lines);
  }

  const nextLine = `base_url = "${escapeTomlBasicString(trimmedBaseUrl.replace(/\s+/g, ''))}"`;
  if (matches.length > 0) {
    const [firstMatch, ...duplicateMatches] = matches;
    lines[firstMatch.index] = nextLine;
    for (const match of [...duplicateMatches].reverse()) {
      lines.splice(match.index, 1);
    }
    return finalizeTomlText(lines);
  }

  lines.splice(getSectionInsertIndex(lines, sectionRange), 0, nextLine);
  return finalizeTomlText(lines);
}
