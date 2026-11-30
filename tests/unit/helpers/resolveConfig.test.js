import { describe, it } from 'vitest';
import assert from 'assert';
import resolveConfig from '../../../lib/helpers/resolveConfig.js';

describe('helpers::resolveConfig', () => {
  it('should ignore FormData getHeaders inherited only from Object.prototype', () => {
    if (typeof globalThis.FormData !== 'function') {
      return;
    }

    let called = false;
    Object.prototype.getHeaders = () => {
      called = true;
      return { 'X-Injected': 'yes' };
    };

    try {
      const config = resolveConfig({
        url: '/upload',
        data: new globalThis.FormData(),
      });

      assert.strictEqual(called, false);
      assert.strictEqual(config.headers.get('X-Injected'), undefined);
    } finally {
      delete Object.prototype.getHeaders;
    }
  });

  it('should still use an own FormData getHeaders implementation', () => {
    if (typeof globalThis.FormData !== 'function') {
      return;
    }

    const data = new globalThis.FormData();
    data.getHeaders = () => ({ 'Content-Type': 'multipart/form-data; boundary=custom' });

    const config = resolveConfig({
      url: '/upload',
      data,
    });

    assert.strictEqual(config.headers.get('Content-Type'), 'multipart/form-data; boundary=custom');
  });
});
