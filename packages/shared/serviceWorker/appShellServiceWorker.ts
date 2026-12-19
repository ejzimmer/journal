/// <reference lib="webworker" />

import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { fetchTimeoutPlugin } from './fetchTimeoutPlugin';

declare const self: ServiceWorkerGlobalScope;

// Chrome holds a waiting worker back until the old one has no work in
// flight, for up to five minutes, so the new worker skips waiting as soon as
// it installs and that wait happens in the background. The app is a single
// bundle, so a page still running the previous build keeps working under the
// new worker until it reloads.
self.addEventListener('install', () => self.skipWaiting());
clientsClaim();

precacheAndRoute(self.__WB_MANIFEST);

// Serve the app shell for any same-origin navigation that isn't a request
// for a build asset or a Netlify function, so client-side routes resolve
// while offline.
const fileExtensionRegexp = /\/[^/?]+\.[^/]+$/;
registerRoute(
  ({ request, url }) => {
    if (request.mode !== 'navigate') return false;
    if (url.pathname.startsWith('/_')) return false;
    if (url.pathname.startsWith('/api/')) return false;
    if (url.pathname.match(fileExtensionRegexp)) return false;
    return true;
  },
  createHandlerBoundToURL(`${process.env.PUBLIC_URL}/index.html`),
);

registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new StaleWhileRevalidate({
    cacheName: 'google-fonts-stylesheets',
    plugins: [fetchTimeoutPlugin],
  }),
);

registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'google-fonts-webfonts',
    plugins: [
      fetchTimeoutPlugin,
      new ExpirationPlugin({
        maxEntries: 30,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
    ],
  }),
);
