import { register } from './serviceWorkerRegistration';

function stubServiceWorker({ controller }: { controller: object | null }) {
  const registration = {
    update: jest.fn().mockResolvedValue(undefined),
  };
  const container = Object.assign(new EventTarget(), {
    controller,
    ready: new Promise(() => {}),
    register: jest.fn().mockResolvedValue(registration),
  });
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: container,
  });
  return { registration, container };
}

function setVisibility(visibilityState: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: visibilityState,
  });
  document.dispatchEvent(new Event('visibilitychange'));
}

const addedDocumentListeners: Parameters<typeof document.addEventListener>[] =
  [];

async function registerOnLoad(config: Parameters<typeof register>[0]) {
  jest.spyOn(document, 'addEventListener').mockImplementation((...args) => {
    addedDocumentListeners.push(args);
    EventTarget.prototype.addEventListener.apply(document, args);
  });
  register(config);
  window.dispatchEvent(new Event('load'));
  await new Promise((resolve) => setTimeout(resolve));
}

describe('register', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, NODE_ENV: 'production', PUBLIC_URL: '' };
    global.fetch = jest.fn().mockResolvedValue({
      status: 200,
      headers: new Headers({ 'content-type': 'application/javascript' }),
    });
  });

  afterEach(() => {
    process.env = originalEnv;
    addedDocumentListeners
      .splice(0)
      .forEach(([type, listener]) =>
        document.removeEventListener(type, listener),
      );
  });

  describe('when the page loaded under a service worker', () => {
    describe('and a new version takes over the page', () => {
      it('reports the update', async () => {
        const { container } = stubServiceWorker({ controller: {} });
        const onUpdate = jest.fn();
        await registerOnLoad({ onUpdate });

        container.dispatchEvent(new Event('controllerchange'));

        expect(onUpdate).toHaveBeenCalled();
      });
    });
  });

  describe('when the page loaded without a service worker', () => {
    describe('and a service worker takes over the page', () => {
      it("doesn't report an update, because the page's code came from the network", async () => {
        const { container } = stubServiceWorker({ controller: null });
        const onUpdate = jest.fn();
        await registerOnLoad({ onUpdate });

        container.dispatchEvent(new Event('controllerchange'));

        expect(onUpdate).not.toHaveBeenCalled();
      });
    });
  });

  describe('when the page becomes visible again', () => {
    it('checks for a new version', async () => {
      const { registration } = stubServiceWorker({ controller: {} });
      await registerOnLoad({});

      setVisibility('visible');

      expect(registration.update).toHaveBeenCalled();
    });
  });
});
