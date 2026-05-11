"use client";

export async function streamMockResponse(
  text: string,
  onToken: (token: string) => void,
  options: { signal?: AbortSignal; thinkingMs?: number } = {},
): Promise<void> {
  const { signal, thinkingMs = 400 } = options;
  if (signal?.aborted) return;

  // Initial "thinking" delay before tokens arrive.
  await wait(thinkingMs, signal);
  if (signal?.aborted) return;

  const tokens = text.match(/[^\s]+\s*|\s+/g) ?? [text];
  for (const t of tokens) {
    if (signal?.aborted) return;
    onToken(t);
    await wait(18 + Math.random() * 38, signal);
  }
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    const id = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        resolve();
      },
      { once: true },
    );
  });
}
