interface ClaudeDownloads {
  save: (file: { filename: string; data: string | Blob }) => Promise<unknown>;
}
type ClaudeHost = { use: (name: string) => Promise<unknown> };

/**
 * Télécharge un fichier texte. Dans un aperçu Claude (cadre sandbox où les
 * téléchargements classiques sont bloqués), passe par la capacité « downloads ».
 */
export async function downloadTextFile(fileName: string, content: string, mime = 'application/json'): Promise<void> {
  const host = (window as unknown as { claude?: ClaudeHost }).claude;
  if (host?.use) {
    const downloads = (await host.use('downloads')) as ClaudeDownloads | null;
    if (!downloads) throw new Error('downloads unavailable');
    await downloads.save({ filename: fileName, data: new Blob([content], { type: mime }) });
    return;
  }
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
