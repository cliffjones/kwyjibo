import manifestText from '../public/manifest.webmanifest?raw';

type Manifest = {
  id?: string;
  start_url: string;
  scope: string;
  display: string;
  icons: { src: string; sizes: string; type: string }[];
};

const manifest: Manifest = JSON.parse(manifestText);

describe('web app manifest', () => {
  it.each(['/', '/k/'])('keeps the app identity and scope within deployment base %s', (base) => {
    const manifestUrl = new URL(`${base}manifest.webmanifest`, 'https://example.com');
    const startUrl = new URL(manifest.start_url, manifestUrl);
    const id = manifest.id === undefined ? startUrl : new URL(manifest.id, startUrl.origin);

    expect(startUrl.pathname).toBe(base);
    expect(id.pathname).toBe(base);
    expect(new URL(manifest.scope, manifestUrl).pathname).toBe(base);
    expect(manifest.display).toBe('standalone');
  });

  it.each([192, 512])('declares a %s-pixel PNG icon', (size) => {
    const icon = manifest.icons.find(({ sizes }) => sizes === `${size}x${size}`);
    expect(icon?.type).toBe('image/png');
    expect(icon?.src).toBeTruthy();
  });
});
