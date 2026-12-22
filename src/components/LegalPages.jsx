import { ArrowLeft } from 'lucide-react';
import { FlowraaConfig } from '../config.js';

export function PrivacyPage({ onBack }) {
  return (
    <main className="container">
      <article className="legal-content">
        <button type="button" className="btn btn-outline btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </button>
        <h1>Privacy Policy</h1>
        <span className="last-updated">Effective Date: September 28, 2026</span>

        <div className="highlight-card">
          <strong>Summary: Zero Cloud. Zero Ads. Complete Privacy.</strong>
          <p style={{ margin: '6px 0 0' }}>
            Flowraa is built with the belief that your personal schedule, study habits, and expenses belong exclusively
            to you. The app collects no personal data or telemetry.
          </p>
        </div>

        <h2>1. The Flowraa Android Application</h2>
        <ul>
          <li><strong>No Telemetry or Tracking:</strong> Zero ads, zero analytics SDKs, zero third-party trackers.</li>
          <li><strong>Local Device Storage:</strong> Tasks, timetables, expenses, and settings live locally in SQLite.</li>
          <li><strong>No Account Required:</strong> You never sign in or send credentials to a remote server.</li>
          <li><strong>Offline Alarms:</strong> Scheduled directly with Android using local exact alarm APIs.</li>
          <li><strong>Update Checks:</strong> When opened, Flowraa queries public GitHub Releases only to detect newer APKs.</li>
        </ul>

        <h2>2. Device Permissions</h2>
        <ul>
          <li><code>POST_NOTIFICATIONS</code>: Local reminders and action buttons.</li>
          <li><code>SCHEDULE_EXACT_ALARM</code> / <code>USE_EXACT_ALARM</code>: Exact-minute task alarms.</li>
          <li><code>RECEIVE_BOOT_COMPLETED</code>: Reschedules reminders after phone restarts.</li>
          <li><code>REQUEST_INSTALL_PACKAGES</code>: Lets you install newer Flowraa APK releases directly when confirmed.</li>
        </ul>

        <h2>3. Website &amp; Feedback Form</h2>
        <ul>
          <li><strong>No Tracking Cookies:</strong> Uses <code>localStorage</code> strictly for theme/palette preferences and form cooldown.</li>
          <li><strong>Feedback Form:</strong> Submitted details go directly to <code>{FlowraaConfig.developer.email}</code> via FormSubmit.</li>
        </ul>

        <h2>4. Contact</h2>
        <p>
          <strong>{FlowraaConfig.developer.name}</strong><br />
          Email: <a href={`mailto:${FlowraaConfig.developer.email}`}>{FlowraaConfig.developer.email}</a><br />
          Repository:{' '}
          <a href={FlowraaConfig.developer.githubRepoUrl} target="_blank" rel="noopener noreferrer">
            {FlowraaConfig.developer.githubRepoUrl}
          </a>
        </p>
      </article>
    </main>
  );
}

export function TermsPage({ onBack }) {
  return (
    <main className="container">
      <article className="legal-content">
        <button type="button" className="btn btn-outline btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </button>
        <h1>Terms of Service</h1>
        <span className="last-updated">Effective Date: September 28, 2026</span>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By downloading, installing, or using <strong>Flowraa</strong> or this website, you agree to these terms.
        </p>

        <h2>2. Source Repository</h2>
        <p>
          Source code and official APK releases are hosted at{' '}
          <a href={FlowraaConfig.developer.githubRepoUrl} target="_blank" rel="noopener noreferrer">
            {FlowraaConfig.developer.githubRepoUrl}
          </a>.
        </p>

        <h2>3. Disclaimer of Warranty</h2>
        <p>
          Flowraa is provided &ldquo;AS IS&rdquo; without warranty of any kind, express or implied, to the fullest
          extent permitted by applicable law.
        </p>

        <h2>4. Local Data Responsibility</h2>
        <p>
          Because Flowraa stores records strictly offline on your device without cloud sync, please use the built-in
          CSV export feature to back up important expense records.
        </p>

        <h2>5. Contact</h2>
        <p>
          Questions may be sent to{' '}
          <a href={`mailto:${FlowraaConfig.developer.email}`}>{FlowraaConfig.developer.email}</a>.
        </p>
      </article>
    </main>
  );
}
