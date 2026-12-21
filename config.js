/**
 * Flowraa Website Configuration
 * Single source of truth for app links, repository connection, developer info,
 * donation details, and form settings.
 */

const FlowraaConfig = {
  app: {
    name: "Flowraa",
    packageId: "com.flowra.flowra",
    releasesApiUrl: "https://api.github.com/repos/Itzjay169/Flowraa_App/releases?per_page=10",
    latestReleasePageUrl: "https://github.com/Itzjay169/Flowraa_App/releases/latest",
    releasesJsonUrl: "releases.json",
    minAndroidVersion: "Android 8.0+",
  },

  developer: {
    name: "Vexora Technology",
    bio: "Flowraa is developed by Vexora Technology to provide students with distraction-free, privacy-first productivity. Lead Developer: Jay",
    location: "India",
    email: "magicianbusiness30@gmail.com",
    instagramUrl: "https://www.instagram.com/jay_dev._._",
    githubRepoUrl: "https://github.com/Itzjay169/Flowraa_App",
    githubIssuesUrl: "https://github.com/Itzjay169/Flowraa_App/issues/new",
  },

  donation: {
    upiId: "jaykishandas30@oksbi",
  },

  forms: {
    targetEmail: "magicianbusiness30@gmail.com",
    cooldownSeconds: 60,
  },
};

Object.freeze(FlowraaConfig);
