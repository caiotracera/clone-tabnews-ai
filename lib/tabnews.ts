export const TABNEWS_URL = "https://www.tabnews.com.br";

const CONTENTS_URL = `${TABNEWS_URL}/api/v1/contents?strategy=new&page=1&per_page=1`;

export function parseTotalRows(headers: Headers): number | null {
  const raw = headers.get("x-pagination-total-rows");

  if (!raw) return null;

  const total = Number(raw);

  if (!Number.isInteger(total) || total < 0) return null;

  return total;
}

export function formatTotal(total: number | null): string {
  if (total === null) return "—";

  return total.toLocaleString("pt-BR");
}

export async function fetchTotalContents(): Promise<number | null> {
  try {
    const response = await fetch(CONTENTS_URL, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return null;

    return parseTotalRows(response.headers);
  } catch {
    return null;
  }
}
