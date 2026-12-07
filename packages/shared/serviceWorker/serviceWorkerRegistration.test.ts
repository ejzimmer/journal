import { register } from './serviceWorkerRegistration';

function createWorker() {
  return Object.assign(new EventTarget(), { state: 'installing' });
}

function installWorker(worker: ReturnType<typeof createWorker>) {
  worker.state = 'installed';
  worker.dispatchEvent(new Event('statechange'));
}

function stubServiceWorker({
  waiting = null,
  installing = null,
}: {
  waiting?: object | null;
  installing?: object | null;
}) {
  const registration = Object.assign(new EventTarget(), {
    waiting,
    installing,
    update: jest.fn().mockResolvedValue(undefined),
  });
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {
      controller: {},
      ready: new Promise(() => {}),
      register: jest.fn().mockResolvedValue(registration),
    },
  });
  return registration;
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

async function registerOnLoad(onUpdate: jest.Mock) {
  jest.spyOn(document, 'addEventListener').mockImplementation((...args) => {
    addedDocumentListeners.push(args);
    EventTarget.prototype.addEventListener.apply(document, args);
  });
  register({ onUpdate });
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

  describe('when a new version was already waiting before the page loaded', () => {
    it('reports the update', async () => {
      const registration = stubServiceWorker({ waiting: {} });
      const onUpdate = jest.fn();

      await registerOnLoad(onUpdate);

      expect(onUpdate).toHaveBeenCalledWith(registration);
    });
  });

  describe('when a new version was already installing before the page loaded', () => {
    it('reports the update once it has installed', async () => {
      const worker = createWorker();
      const registration = stubServiceWorker({ installing: worker });
      const onUpdate = jest.fn();
      await registerOnLoad(onUpdate);

      installWorker(worker);

      expect(onUpdate).toHaveBeenCalledWith(registration);
    });
  });

  describe('when a new version is found after the page loaded', () => {
    it('reports the update once it has installed', async () => {
      const registration = stubServiceWorker({});
      const onUpdate = jest.fn();
      await registerOnLoad(onUpdate);
      const worker = createWorker();

      registration.installing = worker;
      registration.dispatchEvent(new Event('updatefound'));
      installWorker(worker);

      expect(onUpdate).toHaveBeenCalledWith(registration);
    });
  });

  describe('when the page becomes visible again', () => {
    it('checks for a new version', async () => {
      const registration = stubServiceWorker({});
      await registerOnLoad(jest.fn());

      setVisibility('visible');

      expect(registration.update).toHaveBeenCalled();
    });

    describe('and a new version is waiting', () => {
      it('reports the update', async () => {
        const registration = stubServiceWorker({});
        const onUpdate = jest.fn();
        await registerOnLoad(onUpdate);

        registration.waiting = {};
        setVisibility('visible');

        expect(onUpdate).toHaveBeenCalledWith(registration);
      });
    });
  });
});
