import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { stagePages } from '../../scripts/stage-pages.mjs';

test('发布保留页面及资源字节，排除源码、测试和未登记文件', t => {
    const base = mkdtempSync(join(tmpdir(), 'pages-'));
    t.after(() => rmSync(base, { recursive: true, force: true }));
    const first = join(base, 'first');
    assert.equal(stagePages(first), 20);
    const files = readdirSync(first, { recursive: true, withFileTypes: true })
        .filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(first.length + 1));
    assert.equal(files.length, 20);
    for (const path of files) {
        assert.doesNotMatch(path, /^(?:\.|scripts|work-products)|\.md$/);
        const original = new URL('../../' + path.replaceAll('\\', '/'), import.meta.url);
        assert.deepEqual(readFileSync(join(first, path)), readFileSync(original), path);
    }

    writeFileSync(join(first, 'admin', 'local.txt'), 'private');
    const second = join(base, 'second');
    assert.equal(stagePages(second, first), 20);
    assert.throws(() => readFileSync(join(second, 'admin', 'local.txt')), { code: 'ENOENT' });
    assert.throws(() => stagePages(first), { code: 'EEXIST' });
    writeFileSync(join(second, 'admin', 'config.json'), '{');
    assert.throws(() => stagePages(join(base, 'invalid'), second), SyntaxError);
});
