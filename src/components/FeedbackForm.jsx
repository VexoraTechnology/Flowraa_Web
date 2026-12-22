import { useState } from 'react';
import { FlowraaConfig } from '../config.js';

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

export function FeedbackForm({ latestRelease }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [type, setType] = useState('Feature request');
  const [version, setVersion] = useState(latestRelease.version);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { kind: 'success'|'error', text: string, showFallback: bool }

  const targetEmail = FlowraaConfig.forms.targetEmail;

  const subject = `[Flowraa ${type}] Suggestion from ${name.trim() || 'Anonymous'} (v${version})`;
  const body = `Name: ${name.trim() || 'Anonymous'}\nEmail: ${email.trim() || 'Not provided'}\nVersion: ${version}\nType: ${type}\n\nMessage:\n${message.trim()}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const ghIssueUrl = `${FlowraaConfig.developer.githubIssuesUrl}?title=${encodeURIComponent(`[${type}] ${message.trim().slice(0, 48)}`)}&body=${encodeURIComponent(`### Suggestion Details\n- **Type**: ${type}\n- **Version**: ${version}\n- **Submitted by**: ${name.trim() || 'Anonymous'}\n\n### Description\n${message.trim()}`)}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (honeypot.trim().length > 0) {
      setStatus({ kind: 'success', text: 'Thank you! Your suggestion was received.', showFallback: false });
      setMessage('');
      return;
    }

    const last = readStorage('flowra_suggestion_timestamp');
    const cooldown = FlowraaConfig.forms.cooldownSeconds;
    if (last) {
      const elapsed = Math.floor((Date.now() - parseInt(last, 10)) / 1000);
      if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < cooldown) {
        setStatus({
          kind: 'error',
          text: `Please wait ${cooldown - elapsed} seconds before sending another suggestion.`,
          showFallback: false,
        });
        return;
      }
    }

    const trimmedMsg = message.trim();
    if (!trimmedMsg) {
      setStatus({ kind: 'error', text: 'Please enter your suggestion or feedback message.', showFallback: false });
      return;
    }

    setSubmitting(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: subject,
          name: name.trim() || 'Anonymous',
          email: email.trim() || 'Not provided',
          type,
          version,
          message: trimmedMsg,
          _replyto: email.trim() || targetEmail,
          _captcha: 'false',
        }),
      });
      clearTimeout(timer);

      let result = {};
      try {
        result = await response.json();
      } catch {
        result = { message: 'Unexpected response from server.' };
      }

      if (typeof result.message === 'string' && result.message.toLowerCase().includes('activat')) {
        setStatus({
          kind: 'success',
          text: `One-time activation required for ${targetEmail}. Open the FormSubmit email in your inbox or spam folder and click the activation link once.`,
          showFallback: true,
        });
        return;
      }

      const okMsg = typeof result.message === 'string' && result.message.toLowerCase().includes('success');
      if (response.ok && (result.success === 'true' || result.success === true || okMsg)) {
        writeStorage('flowra_suggestion_timestamp', String(Date.now()));
        setStatus({
          kind: 'success',
          text: `Thank you! Your suggestion was sent successfully to ${targetEmail}.`,
          showFallback: false,
        });
        setName('');
        setEmail('');
        setMessage('');
      } else {
        throw new Error(result.message || 'Submission failed.');
      }
    } catch (err) {
      clearTimeout(timer);
      const reason =
        err?.name === 'AbortError'
          ? 'The delivery service took too long to respond.'
          : err?.message || 'Network error or service unavailable.';
      setStatus({
        kind: 'error',
        text: `Could not send automatically. ${reason} Use one of the direct options below for ${targetEmail}.`,
        showFallback: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="suggestion-wrap">
      <div className="suggestion-form-card">
        <form onSubmit={handleSubmit} noValidate>
          <input
            type="text"
            name="hp_website_url"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            style={{ display: 'none' }}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <div className="form-group">
            <label htmlFor="suggestName">
              Your Name <span className="label-opt">(optional)</span>
            </label>
            <input
              id="suggestName"
              type="text"
              placeholder="e.g. Alex"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="suggestEmail">
              Your Email <span className="label-opt">(optional, for replies)</span>
            </label>
            <input
              id="suggestEmail"
              type="email"
              placeholder="e.g. alex@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="suggestType">Type</label>
              <select id="suggestType" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="Feature request">Feature request</option>
                <option value="Improvement">Improvement</option>
                <option value="Bug report">Bug report</option>
                <option value="Other">Other feedback</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="suggestVersion">Flowraa Version</label>
              <select id="suggestVersion" value={version} onChange={(e) => setVersion(e.target.value)}>
                <option value={latestRelease.version}>
                  v{latestRelease.version} ({latestRelease.releaseDate || 'Latest'})
                </option>
                <option value="Not installed yet">Not installed yet / Exploring</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="suggestMessage">
              Your Message <span className="label-req">*</span>
            </label>
            <textarea
              id="suggestMessage"
              maxLength={1000}
              placeholder="Describe your idea or issue..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <div className="char-counter-row">
              <span>Be as specific as possible</span>
              <span className="tabular-nums">{message.length} / 1000</span>
            </div>
          </div>

          <p className="form-privacy-note">Your email is used only to reply to your message.</p>

          {status && (
            <div
              className={`alert-box ${status.kind === 'success' ? 'alert-success' : 'alert-error'}`}
              role={status.kind === 'success' ? 'status' : 'alert'}
            >
              {status.text}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Sending...' : 'Submit Suggestion'}
          </button>

          {status?.showFallback && (
            <div className="fallback-actions">
              <a href={gmailUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ width: '100%' }}>
                Open &amp; Send in Gmail
              </a>
              <a href={mailtoUrl} className="btn btn-outline" style={{ width: '100%' }}>
                Open Default Email App
              </a>
              <a href={ghIssueUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ width: '100%' }}>
                Open on GitHub Issues
              </a>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
