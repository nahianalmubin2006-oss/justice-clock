import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPair, SignJWT } from 'jose';
import firebaseConfig from '../firebase-applet-config.json';
import { createRequireAdmin } from '../src/server/adminAuth';
import { assertPublicUrl, fetchPublicUrl, isPublicAddress } from '../src/server/safeFetch';
import { getRecordBadge, isDemoCase } from '../src/utils/caseLabels';

const MASTER = 'nahianalmubin2006@gmail.com';
const { projectId } = firebaseConfig;

describe('Admin authentication', async () => {
  const good = await generateKeyPair('RS256');
  const other = await generateKeyPair('RS256');
  const sign = (claims: Record<string, unknown>, key = good.privateKey, exp = '1h', aud = projectId) =>
    new SignJWT(claims)
      .setProtectedHeader({ alg: 'RS256' })
      .setSubject('uid-1')
      .setIssuer(`https://securetoken.google.com/${projectId}`)
      .setAudience(aud)
      .setIssuedAt()
      .setExpirationTime(exp)
      .sign(key);

  const run = async (token: string | null, listed = false) => {
    let status = 200;
    let passed = false;
    const res: any = { status: (s: number) => ((status = s), res), json: () => res };
    const guard = createRequireAdmin(async () => good.publicKey, async () => listed);
    await guard(
      { headers: token ? { authorization: `Bearer ${token}` } : {} } as any,
      res,
      () => (passed = true)
    );
    return passed ? 'ok' : status;
  };
  const master = { email: MASTER, email_verified: true };

  it('accepts the master admin and listed admins', async () => {
    assert.equal(await run(await sign(master)), 'ok');
    assert.equal(await run(await sign({ email: 'a@b.c' }), true), 'ok');
  });
  it('rejects missing, forged, expired and wrong-project tokens', async () => {
    assert.equal(await run(null), 401);
    assert.equal(await run('nonsense', true), 401);
    assert.equal(await run(await sign(master, other.privateKey), true), 401);
    assert.equal(await run(await sign(master, good.privateKey, '-1h'), true), 401);
    assert.equal(await run(await sign(master, good.privateKey, '1h', 'other'), true), 401);
  });
  it('rejects ordinary users and an unverified master email', async () => {
    assert.equal(await run(await sign({ email: 'a@b.c', email_verified: true })), 403);
    assert.equal(await run(await sign({ email: MASTER, email_verified: false })), 403);
  });
});

describe('Feed URL safety', () => {
  it('classifies addresses', () => {
    for (const ip of ['127.0.0.1', '10.1.1.1', '172.20.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', '::ffff:127.0.0.1', 'fd00::1', 'fe80::1', '2002:7f00:1::'])
      assert.equal(isPublicAddress(ip), false, ip);
    for (const ip of ['8.8.8.8', '172.32.0.1', '2606:4700::1111'])
      assert.equal(isPublicAddress(ip), true, ip);
  });
  it('rejects unsafe URLs, including encoded addresses', async () => {
    for (const u of ['file:///etc/passwd', 'http://localhost/', 'http://2130706433/', 'http://0x7f.1/', 'http://[::1]/', 'http://172.20.0.1/'])
      await assert.rejects(assertPublicUrl(u), u);
  });
  it('rejects a redirect to a private address', async (t) => {
    const mock = t.mock.method(globalThis, 'fetch', async () =>
      new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/' } })
    );
    await assert.rejects(fetchPublicUrl('http://8.8.8.8/', {}), /restricted/);
    assert.equal(mock.mock.callCount(), 1);
  });
});

describe('Case badges', () => {
  const item = (ver: string, raw?: object) => ({ id: 'X', ver, raw }) as any;
  const real = { publicationStatus: 'published', updatedBy: MASTER, sources: [{ publisher: 'Dhaka Tribune' }] };
  it('only shows verified for verified real cases', () => {
    assert.equal(getRecordBadge(item('verified', real), 'en').verified, true);
    assert.equal(getRecordBadge(item('partial', real), 'en').verified, false);
    assert.equal(getRecordBadge(item('unverified', real), 'en').text, 'Unverified');
  });
  it('labels sample and previously seeded cases as demo', () => {
    assert.equal(isDemoCase(item('verified')), true);
    const seeded = item('verified', { ...real, sources: [{ publisher: 'Public Legal Repository' }] });
    assert.match(getRecordBadge(seeded, 'en').text, /FICTIONAL DEMO/);
    assert.equal(getRecordBadge(seeded, 'en').verified, false);
  });
});
