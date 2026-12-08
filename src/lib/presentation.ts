import fs from 'node:fs';
import path from 'node:path';

const pageNames = ['programs', 'camps', 'book', 'about', 'coaching', 'shop', 'tryouts'] as const;
const portraitPageNames = ['coaching', 'shop'] as const;
const contactFields = ['name', 'role', 'phone', 'email', 'locality'] as const;

type Rate = { label: string; amount: string };

type Content = {
  brand?: { name?: string; tagline?: string; footer?: string; faithStatement?: string; lockup?: string };
  hero?: { eyebrow?: string; title?: string; line?: string; description?: string; image?: string; alt?: string; position?: string; shield?: string; shieldAlt?: string; stripImages?: string[]; equipmentImages?: string[]; ladderImage?: string; panelTexture?: string; apparelImage?: string; serviceDescriptions?: string[]; serviceImages?: string[] };
  fonts?: { display?: string; body?: string };
  pages?: Partial<Record<(typeof pageNames)[number], string>>;
  portraitPositions?: Partial<Record<(typeof portraitPageNames)[number], string>>;
  business?: {
    contact?: Record<(typeof contactFields)[number], string>;
    trainingRates?: { private: Rate[]; team: Rate[] };
  };
};

const blank: Content = {};
const processEnv = (globalThis as typeof globalThis & { process: { env: Record<string, string | undefined>; cwd(): string } }).process;
const externalDir = processEnv.env.MP7_PRIVATE_CONTENT_DIR;
if (processEnv.env.CI && externalDir) throw new Error('Private content builds are disabled in CI.');

function allowedAsset(value: unknown): value is string {
  return typeof value === 'string' && /^\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value) && !value.includes('..');
}

function safePosition(value: unknown): value is string {
  return typeof value === 'string' && /^(?:center|top|bottom|left|right|\d{1,3}%)(?:\s+(?:center|top|bottom|left|right|\d{1,3}%))?$/.test(value);
}

function nonemptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validRates(value: unknown): value is Rate[] {
  return Array.isArray(value) && value.length > 0 && value.every(row =>
    row && typeof row === 'object' && !Array.isArray(row)
    && Object.keys(row).length === 2 && nonemptyString(row.label) && nonemptyString(row.amount)
  );
}

function loadContent(): Content {
  if (!externalDir) return blank;
  if (!path.isAbsolute(externalDir)) throw new Error('MP7_PRIVATE_CONTENT_DIR must be an absolute path.');
  const root = fs.realpathSync(path.resolve(externalDir));
  const repo = fs.realpathSync(path.resolve(processEnv.cwd()));
  if (root === repo || root.startsWith(`${repo}${path.sep}`)) throw new Error('Private content must live outside the Git worktree.');
  let ancestor = root;
  while (true) {
    if (fs.existsSync(path.join(ancestor, '.git'))) throw new Error('Private content must live outside all Git worktrees.');
    const parent = path.dirname(ancestor);
    if (parent === ancestor) break;
    ancestor = parent;
  }
  const configPath = path.join(root, 'content.json');
  if (!fs.statSync(configPath).isFile()) throw new Error('Private content configuration must be a file.');
  const parsed: unknown = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Private content must be a JSON object.');
  const data = parsed as Content;
  const keys = (value: object | undefined, allowed: string[], label: string) => {
    if (value !== undefined && (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !allowed.includes(key)))) throw new Error(`Invalid or unsupported ${label} content.`);
  };
  keys(data, ['brand', 'hero', 'fonts', 'pages', 'portraitPositions', 'business'], 'root');
  keys(data.brand, ['name', 'tagline', 'footer', 'faithStatement', 'lockup'], 'brand');
  const heroLists = { stripImages: 4, equipmentImages: 2, serviceDescriptions: 6, serviceImages: 6 } as const;
  keys(data.hero, ['eyebrow', 'title', 'line', 'description', 'image', 'alt', 'position', 'shield', 'shieldAlt', 'ladderImage', 'panelTexture', 'apparelImage', ...Object.keys(heroLists)], 'hero');
  keys(data.fonts, ['display', 'body'], 'fonts');
  keys(data.pages, [...pageNames], 'pages');
  keys(data.portraitPositions, [...portraitPageNames], 'portraitPositions');
  if (Object.values(data.portraitPositions ?? {}).some(value => !safePosition(value))) {
    throw new Error('Invalid page portrait position.');
  }
  keys(data.business, ['contact', 'trainingRates'], 'business');
  const contact = data.business?.contact;
  keys(contact, [...contactFields], 'business.contact');
  if (contact && (
    !contactFields.every(field => nonemptyString(contact[field]))
    || !/^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(contact.email)
    || !/^(?:\+1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}$/.test(contact.phone)
  )) throw new Error('Private business contact requires a name, role, locality, email and US phone number.');
  const trainingRates = data.business?.trainingRates;
  keys(trainingRates, ['private', 'team'], 'business.trainingRates');
  if (trainingRates && (!validRates(trainingRates.private) || !validRates(trainingRates.team))) {
    throw new Error('Private business training rates require private and team lists with labels and amounts.');
  }
  for (const group of [data.brand, data.hero, data.fonts]) {
    if (group && Object.entries(group).some(([key, value]) => {
      const stringList = group === data.hero && Object.hasOwn(heroLists, key);
      return !stringList && typeof value !== 'string';
    })) throw new Error('Private content fields must be strings.');
  }
  for (const [key, expected] of Object.entries(heroLists)) {
    const values = data.hero?.[key as keyof typeof heroLists];
    if (values !== undefined && (!Array.isArray(values) || values.length !== expected || values.some(value => typeof value !== 'string'))) {
      throw new Error(`hero.${key} must contain ${expected} strings.`);
    }
  }
  if (data.hero?.position !== undefined && !safePosition(data.hero.position)) throw new Error('Invalid hero position.');
  if (!data.hero?.title || !data.hero.image || !data.hero.alt) throw new Error('Private content requires a hero title, image, and alternative text.');
  const assetRoot = fs.realpathSync(path.join(root, 'assets'));
  const assets = [
    data.brand?.lockup,
    data.hero.image,
    data.hero.shield,
    data.hero.ladderImage,
    data.hero.panelTexture,
    data.hero.apparelImage,
    data.fonts?.display,
    data.fonts?.body,
    ...(data.hero.stripImages ?? []),
    ...(data.hero.serviceImages ?? []),
    ...(data.hero.equipmentImages ?? []),
    ...Object.values(data.pages ?? {}),
  ];
  for (const value of assets) {
    if (value === undefined) continue;
    if (!allowedAsset(value)) throw new Error('Private assets must use a local /filename path.');
    const file = fs.realpathSync(path.join(assetRoot, value.slice(1)));
    if (!file.startsWith(`${assetRoot}${path.sep}`) || !fs.statSync(file).isFile()) throw new Error('Private asset is missing or outside assets/.');
  }
  return data;
}

export const presentation = loadContent();
