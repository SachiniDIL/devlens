import { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  const res = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions`,
    {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; DevLens/1.0)",
        Accept: "text/html,application/xhtml+xml",
      },
      next: { revalidate: 3600 },
    }
  );

  if (!res.ok) {
    return Response.json(
      { error: `GitHub returned ${res.status}` },
      { status: res.status }
    );
  }

  const html = await res.text();
  const contributions: Record<string, number> = {};

  // GitHub's contribution calendar uses SVG <rect> elements with data-date and data-count:
  //   <rect ... data-date="2024-06-01" data-count="3" data-level="2" ... />
  // Older markup used <td> cells with tooltip text.
  // We try SVG rect first (current GitHub), then fall back to <td> parsing.

  const rectRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*?data-count="(\d+)"/g;
  let match;
  while ((match = rectRegex.exec(html)) !== null) {
    contributions[match[1]] = parseInt(match[2], 10);
  }

  // Also try reversed attribute order: data-count before data-date
  const rectRegex2 = /data-count="(\d+)"[^>]*?data-date="(\d{4}-\d{2}-\d{2})"/g;
  while ((match = rectRegex2.exec(html)) !== null) {
    if (!(match[2] in contributions)) {
      contributions[match[2]] = parseInt(match[1], 10);
    }
  }

  // Fall back to <td> parsing if no rect data found
  if (Object.keys(contributions).length === 0) {
    const segments = html.split("</td>");
    for (const seg of segments) {
      const dateMatch = seg.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
      if (!dateMatch) continue;
      const date = dateMatch[1];

      const countAttrMatch = seg.match(/data-count="(\d+)"/);
      if (countAttrMatch) { contributions[date] = parseInt(countAttrMatch[1], 10); continue; }

      const tooltipMatch = seg.match(/(\d+)\s+contribution/i);
      if (tooltipMatch) { contributions[date] = parseInt(tooltipMatch[1], 10); continue; }

      const levelMatch = seg.match(/data-level="(\d)"/);
      contributions[date] = levelMatch ? ([0, 2, 5, 8, 13][parseInt(levelMatch[1], 10)] ?? 0) : 0;
    }
  }

  // If still nothing (profile private / no contributions), return empty
  return Response.json(contributions);
}
