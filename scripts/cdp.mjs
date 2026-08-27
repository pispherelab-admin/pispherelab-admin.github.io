/**
 * Minimal Chrome DevTools Protocol client — zero dependencies, built on
 * Node's global WebSocket. Shared by the dev-only check scripts.
 */

import { spawn } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const DEFAULT_CHROME =
  process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

/** Launch headless Chrome and attach to a fresh page target. */
export async function launchChrome({ port = 9333, chromePath = DEFAULT_CHROME } = {}) {
  const profile = join(tmpdir(), `orev-cdp-${process.pid}-${port}`);

  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ]);
  chrome.stderr.on('data', () => {});

  const wsUrl = await waitForEndpoint(port);
  const socket = await openSocket(wsUrl);

  const { targetId } = await socket.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await socket.send('Target.attachToTarget', { targetId, flatten: true });

  const send = (method, params = {}) => socket.send(method, params, sessionId);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');

  return {
    send,
    /** Evaluate an expression in the page and return its value. */
    async evaluate(expression, { awaitPromise = false } = {}) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', {
        expression,
        awaitPromise,
        returnByValue: true,
      });
      if (exceptionDetails) throw new Error(exceptionDetails.text ?? 'evaluate failed');
      return result.value;
    },
    async close() {
      socket.close();
      chrome.kill();
      await rm(profile, { recursive: true, force: true }).catch(() => {});
    },
  };
}

async function waitForEndpoint(port) {
  for (let i = 0; i < 80; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      const info = await res.json();
      if (info.webSocketDebuggerUrl) return info.webSocketDebuggerUrl;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Chrome did not expose a DevTools endpoint');
}

function openSocket(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    const pending = new Map();
    let id = 0;

    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id || !pending.has(message.id)) return;
      const { resolve: ok, reject: no } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) no(new Error(message.error.message));
      else ok(message.result);
    });

    socket.addEventListener('error', reject);
    socket.addEventListener('open', () =>
      resolve({
        send(method, params, sessionId) {
          id += 1;
          const payload = { id, method, params };
          if (sessionId) payload.sessionId = sessionId;
          socket.send(JSON.stringify(payload));
          return new Promise((ok, no) => pending.set(id, { resolve: ok, reject: no }));
        },
        close: () => socket.close(),
      }),
    );
  });
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
