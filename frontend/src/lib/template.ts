const COVERPAGE_PLACEHOLDER_PATTERN =
  /<span class="coverpage_link">([^<]+)<\/span>/g;

export type CoverpagePlaceholders = Record<string, string>;

export interface ParsedStandardTermSection {
  number: string;
  heading: string;
  body: string;
}

function stripInlineMarkup(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

export function replaceCoverpagePlaceholders(
  markdown: string,
  replacements: CoverpagePlaceholders,
): string {
  return markdown.replace(
    COVERPAGE_PLACEHOLDER_PATTERN,
    (match, key: string) => replacements[key] ?? key,
  );
}

export function fillStandardTerms(
  markdown: string,
  replacements: CoverpagePlaceholders,
): string {
  return replaceCoverpagePlaceholders(markdown, replacements);
}

export function parseStandardTerms(markdown: string): ParsedStandardTermSection[] {
  const sections: ParsedStandardTermSection[] = [];
  const lines = markdown.split(/\r?\n/);
  let current: { number: string; heading: string; bodyLines: string[] } | null =
    null;

  const flush = () => {
    if (!current) return;
    sections.push({
      number: current.number,
      heading: current.heading,
      body: stripInlineMarkup(current.bodyLines.join(" ").replace(/\s+/g, " ").trim()),
    });
    current = null;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    const headingMatch = /^(\d+)\.\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      flush();
      const number = headingMatch[1];
      const rest = headingMatch[2];
      const boldHeadingMatch = /^\*\*(.+?)\*\*\.?\s*(.*)$/.exec(rest);
      const heading = boldHeadingMatch
        ? boldHeadingMatch[1].trim()
        : stripInlineMarkup(rest).split(".")[0].trim();
      const firstBody = boldHeadingMatch ? boldHeadingMatch[2].trim() : "";
      current = {
        number,
        heading,
        bodyLines: firstBody.length > 0 ? [firstBody] : [],
      };
      continue;
    }
    if (current && trimmed.length > 0) {
      current.bodyLines.push(trimmed);
    }
  }
  flush();
  return sections;
}
