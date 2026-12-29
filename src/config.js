export const FlowraaConfig = Object.freeze({
  app: Object.freeze({
    name: 'Flowraa',
    packageId: 'com.flowra.flowra',
    releasesApiUrl: 'https://api.github.com/repos/Itzjay169/Flowraa_App/releases?per_page=10',
    latestReleasePageUrl: 'https://github.com/Itzjay169/Flowraa_App/releases/latest',
    releasesJsonUrl: './releases.json',
    minAndroidVersion: 'Android 8.0+',
  }),
  developer: Object.freeze({
    name: 'Vexora Technology',
    tagline: 'Innovating Today. Building Tomorrow.',
    bio: 'Flowraa is developed by Vexora Technology to provide students with distraction-free, privacy-first productivity. Lead Developer: Jay',
    location: 'India',
    email: 'magicianbusiness30@gmail.com',
    instagramUrl: 'https://www.instagram.com/jay_dev._._',
    githubRepoUrl: 'https://github.com/Itzjay169/Flowraa_App',
    githubIssuesUrl: 'https://github.com/Itzjay169/Flowraa_App/issues/new',
  }),
  donation: Object.freeze({
    upiId: 'jaykishandas30@oksbi',
  }),
  forms: Object.freeze({
    targetEmail: 'magicianbusiness30@gmail.com',
    cooldownSeconds: 60,
  }),
});

export const FALLBACK_LATEST_RELEASE = Object.freeze({
  line: 'native',
  version: '1.0.3',
  buildNumber: 7,
  releaseDate: '2026-12-29',
  apkFileName: 'Flowraa-v1.0.3.apk',
  fileSizeMb: 16.1,
  sha256: '8c5f68d0becb81b86f9333f8c517b9d195ce6aef1ef27da2f7a1a24e22c92784',
  downloadUrl: 'https://github.com/Itzjay169/Flowraa_App/releases/download/v1.0.3/Flowraa-v1.0.3.apk',
  githubReleaseUrl: 'https://github.com/Itzjay169/Flowraa_App/releases/tag/v1.0.3',
});

export const ASTRYX_PRESETS = [
  { id: 'indigo', label: 'Flowraa Indigo', swatch: '#4F46E5' },
  { id: 'neutral', label: 'Astryx Neutral', swatch: '#2563EB' },
  { id: 'matcha', label: 'Astryx Matcha', swatch: '#2F6B48' },
  { id: 'stone', label: 'Astryx Stone', swatch: '#475569' },
  { id: 'butter', label: 'Astryx Butter', swatch: '#D97706' },
];
