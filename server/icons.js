"use strict";

const FEATURE_ICONS = {
  "heart-pulse": {
    label: "Heart / Healing",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#ee4c33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.1a5 5 0 1 1 7.5 6.5Z"/><path d="M3.5 12h4l1.5-2.5 2 4L12.5 12h8"/></svg>',
  },
  flame: {
    label: "Flame / Emotions",
    svg: '<svg viewBox="0 0 24 24" fill="#ee4c33"><path d="M12 2.2c.6 3.5-.5 5.2-2 7C8.7 10.8 7 12.6 7 15.2A5 5 0 0 0 12 20a5 5 0 0 0 5-4.8c0-1.5-.6-2.7-1.3-3.9-.2 1-1 1.6-1.9 1.9.3-2.7-.5-5.4-1.8-8C11.5 4 11.8 3 12 2.2Z"/><path d="M12 20a2.6 2.6 0 0 1-2.6-2.6c0-1.3 1-2.1 2.6-3.9 1.6 1.8 2.6 2.6 2.6 3.9A2.6 2.6 0 0 1 12 20Z" fill="#fff" opacity=".85"/></svg>',
  },
  users: {
    label: "People / Connection",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#ee4c33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.6c2.3.2 4.1 1.6 4.9 4.4"/></svg>',
  },
  target: {
    label: "Target / Purpose",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#ee4c33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="#ee4c33"/></svg>',
  },
  "heart-check": {
    label: "Heart Check / Self-Worth",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#ee4c33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7.5-4.6-9.3-9A5.4 5.4 0 0 1 12 6.2 5.4 5.4 0 0 1 21.3 12c-1.8 4.4-9.3 9-9.3 9Z"/><path d="m9.5 12 2 2 3.5-4"/></svg>',
  },
  compass: {
    label: "Compass / Direction",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#ee4c33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  },
  sun: {
    label: "Sun / Freedom",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#ee4c33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  },
  shield: {
    label: "Shield / Strength",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#ee4c33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>',
  },
};

const SOCIAL_ICONS = {
  instagram: {
    label: "Instagram",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
  },
  linkedin: {
    label: "LinkedIn",
    svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.49 2.49 0 1 1 0 4.98 2.49 2.49 0 0 1 0-4.98ZM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.5c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9z"/></svg>',
  },
  facebook: {
    label: "Facebook",
    svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.5-1 1-1h2.5V2.5H14c-2.8 0-4 2-4 4.3v1.7H7.5V12H10v9.5h4V12h2.6l.4-3.5H14Z"/></svg>',
  },
  x: {
    label: "X (Twitter)",
    svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  },
  youtube: {
    label: "YouTube",
    svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.8 8.001a2.75 2.75 0 0 0-1.936-1.946C18.158 5.6 12 5.6 12 5.6s-6.158 0-7.864.455A2.75 2.75 0 0 0 2.2 8.001C1.75 9.72 1.75 12 1.75 12s0 2.28.45 3.999a2.75 2.75 0 0 0 1.936 1.946C5.842 18.4 12 18.4 12 18.4s6.158 0 7.864-.455a2.75 2.75 0 0 0 1.936-1.946C22.25 14.28 22.25 12 22.25 12s0-2.28-.45-3.999ZM9.9 14.95V9.05L15.1 12l-5.2 2.95Z"/></svg>',
  },
  website: {
    label: "Website",
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></svg>',
  },
};

function getFeatureIconSvg(key) {
  return (FEATURE_ICONS[key] || FEATURE_ICONS["heart-pulse"]).svg;
}

function getSocialIconSvg(platform) {
  return (SOCIAL_ICONS[platform] || SOCIAL_ICONS.website).svg;
}

module.exports = {
  FEATURE_ICONS,
  SOCIAL_ICONS,
  getFeatureIconSvg,
  getSocialIconSvg,
};
