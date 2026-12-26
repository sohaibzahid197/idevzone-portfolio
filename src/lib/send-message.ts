export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  /** Hidden field that only bots fill in. */
  fax: string;
}

/** Sends a message through the contact API. Returns what went wrong, or null once it is sent. */
export async function sendMessage(message: ContactMessage): Promise<string | null> {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) return null;
    const data: { error?: unknown } | null = await res.json().catch(() => null);
    return typeof data?.error === 'string' && data.error ? data.error : 'Something went wrong while sending your message.';
  } catch {
    return 'Could not reach the server. Please check your connection and try again.';
  }
}
