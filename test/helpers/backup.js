// A phone with a share sheet that keeps the shared file, or closes without sharing.
export const shareSheet = (page) => page.evaluate(() => {
  window.shared = [];
  Object.defineProperty(navigator, 'canShare', { value: ({ files }) => files.length === 1, configurable: true });
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: async ({ files }) => {
      if (window.closeSheet) throw new DOMException('closed', 'AbortError');
      window.shared.push({ name: files[0].name, text: await files[0].text() });
    },
  });
});

export async function chooseFile(page, text, name = 'backup.json') {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.tap('[data-testid="import"]')]);
  await chooser.setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) });
}
