import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test, mock } from 'node:test';

// Only dummy configuration is used. All provider traffic is intercepted.
Object.assign(process.env, {
  RESEND_API_KEY: 're_local_test_dummy',
  TO_EMAIL_ADDRESS: 'owner@example.invalid',
  FROM_EMAIL_ADDRESS: 'sender@example.invalid',
  HCAPTCHA_SECRET_KEY: 'local-test-secret',
});
const localFetch = globalThis.fetch;
let requests = [];
let scenario = 'ok';
globalThis.fetch = async (url, options) => {
  requests.push({ url: String(url), body: options?.body, signal: options?.signal });
  if (String(url) === 'https://api.hcaptcha.com/siteverify') {
    if (scenario === 'captcha-offline') throw new Error('private provider detail');
    if (scenario === 'captcha-timeout') return waitForAbort(options?.signal);
    return new Response(JSON.stringify({ success: scenario === 'captcha-malformed' ? 'false' : scenario !== 'captcha-reject' }), { status: 200 });
  }
  if (String(url) === 'https://api.resend.com/emails') {
    if (scenario === 'email-timeout') return waitForAbort(options?.signal);
    if (scenario === 'email-reject') return new Response(JSON.stringify({ message: 'private provider detail', name: 'validation_error' }), { status: 422 });
    return new Response(JSON.stringify({ id: 'test-only' }), { status: 200 });
  }
  throw new Error('Unexpected external request blocked: ' + url);
};
function waitForAbort(signal) {
  if (!signal) throw new Error('Provider call has no deadline');
  return new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });
}

const { default: handler } = await import('../api/send-message.js');
const { app } = await import('../server.js');
const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
const endpoint = `http://127.0.0.1:${server.address().port}/api/send-message`;
const valid = { user_name: ' Test Visitor ', user_email: "o'connor@example.invalid", subject: ' Test subject ', message: '<script>test</script>\nSecond line', hCaptchaToken: 'test-token' };

async function invoke(kind, body, method = 'POST') {
  requests = [];
  if (kind === 'express') {
    const response = await localFetch(endpoint, { method, headers: { 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return { status: response.status, body: await response.json() };
  }
  const res = { statusCode: 200, setHeader() {}, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
  await handler({ method, body }, res);
  return { status: res.statusCode, body: res.body };
}

try {
  for (const kind of ['serverless', 'express']) {
    await test(`${kind}: valid input preserves reply address and escapes HTML`, async () => {
      scenario = 'ok';
      const response = await invoke(kind, valid);
      assert.equal(response.status, 200);
      assert.equal(response.body.success, true);
      assert.equal(requests.length, 2);
      const outgoing = JSON.parse(requests[1].body);
      assert.equal(outgoing.reply_to, valid.user_email);
      assert.equal(outgoing.subject, 'from your portfolio: Test subject');
      assert.match(outgoing.html, /&lt;script&gt;test&lt;\/script&gt;<br>Second line/);
      assert.match(outgoing.html, /o&#039;connor/);
      assert.doesNotMatch(outgoing.html, /<script>/);
    });
    for (const [label, input] of Object.entries({
      absent: undefined, null: null, array: [], empty: {},
      objectField: { ...valid, user_name: {} },
      arrayField: { ...valid, subject: [] },
      whitespace: { ...valid, message: '  ' },
      badEmail: { ...valid, user_email: 'not-an-email' },
      newlineHeader: { ...valid, subject: 'Subject\r\nInjected' },
      longName: { ...valid, user_name: 'x'.repeat(121) },
      longEmail: { ...valid, user_email: 'x'.repeat(250) + '@example.invalid' },
      longSubject: { ...valid, subject: 'x'.repeat(201) },
      longMessage: { ...valid, message: 'x'.repeat(10001) },
      missingCaptcha: { ...valid, hCaptchaToken: '' },
      longCaptcha: { ...valid, hCaptchaToken: 'x'.repeat(4097) },
    })) {
      await test(`${kind}: rejects ${label} before provider calls`, async () => {
        const response = await invoke(kind, input);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'INVALID_INPUT');
        assert.equal(requests.length, 0);
      });
    }
    for (const [mode, status, code, requestCount] of [
      ['captcha-reject', 400, 'CAPTCHA_FAILED', 1],
      ['captcha-malformed', 400, 'CAPTCHA_FAILED', 1],
      ['captcha-offline', 503, 'CAPTCHA_UNAVAILABLE', 1],
      ['email-reject', 502, 'EMAIL_UNAVAILABLE', 2],
    ]) {
      await test(`${kind}: handles ${mode} without exposing provider details`, async () => {
        scenario = mode;
        const response = await invoke(kind, valid);
        assert.equal(response.status, status);
        assert.equal(response.body.code, code);
        assert.equal(requests.length, requestCount);
        assert.doesNotMatch(JSON.stringify(response.body), /private provider detail/);
      });
    }
    for (const [mode, status, code, count] of [
      ['captcha-timeout', 503, 'CAPTCHA_UNAVAILABLE', 1],
      ['email-timeout', 502, 'EMAIL_UNAVAILABLE', 2],
    ]) {
      await test(`${kind}: aborts a stalled ${mode} request`, async () => {
        const timeout = AbortSignal.timeout.bind(AbortSignal);
        const deadline = mock.method(AbortSignal, 'timeout', (milliseconds) => {
          assert.equal(milliseconds, 10000);
          return timeout(5);
        });
        try {
          scenario = mode;
          const response = await invoke(kind, valid);
          assert.equal(response.status, status);
          assert.equal(response.body.code, code);
          assert.equal(requests.length, count);
          assert.equal(requests.at(-1).signal?.aborted, true);
          assert.doesNotMatch(JSON.stringify(response.body), /Provider call|private provider/);
        } finally {
          deadline.mock.restore();
        }
      });
    }
    await test(`${kind}: missing configuration does not call providers`, async () => {
      const secret = process.env.HCAPTCHA_SECRET_KEY;
      delete process.env.HCAPTCHA_SECRET_KEY;
      try {
        const response = await invoke(kind, valid);
        assert.equal(response.status, 503);
        assert.equal(response.body.code, 'SERVICE_UNAVAILABLE');
        assert.equal(requests.length, 0);
      } finally { process.env.HCAPTCHA_SECRET_KEY = secret; }
    });
  }
  await test('serverless: unsupported method returns 405', async () => {
    const response = await invoke('serverless', undefined, 'GET');
    assert.equal(response.status, 405);
    assert.equal(requests.length, 0);
  });
  await test('express: does not grant cross-origin access to an unrelated website', async () => {
    const response = await localFetch(endpoint, { method: 'OPTIONS', headers: {
      Origin: 'https://untrusted.example.invalid',
      'Access-Control-Request-Method': 'POST',
    } });
    assert.equal(response.headers.get('access-control-allow-origin'), null);
  });
  await test('express: malformed JSON has a controlled 400', async () => {
    const response = await localFetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{invalid' });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).code, 'INVALID_INPUT');
  });
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
  globalThis.fetch = localFetch;
}
