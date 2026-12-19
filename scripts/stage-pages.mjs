import { copyFileSync, lstatSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

// 仅打包现有站点文件。新增公开资源时在这里显式登记。
const publicPaths = [
    'index.html', 'login/index.html', 'noADMIN/index.html', 'noKV/index.html',
    'admin/index.html', 'admin/ADD.txt', 'admin/check', 'admin/config.json',
    'admin/getADDAPI', 'admin/getCloudflareUsage', 'admin/log.json',
    'cdn-cgi/trace', 'locations', 'sub', 'version',
    'data/http.json', 'data/https.json', 'data/socks5.json',
    'vendor/EDT.min.js', 'vendor/字典.json'
];

export function stagePages(destination, source = root) {
    // 目标必须是新目录，防止带入之前构建的文件。
    mkdirSync(destination);
    for (const name of publicPaths) {
        const input = join(source, name);
        const output = join(destination, name);
        const info = lstatSync(input);
        if (!info.isFile() || !info.size || lstatSync(dirname(input)).isSymbolicLink()) {
            throw new Error('Invalid Pages asset: ' + name);
        }
        if (name.endsWith('.json')) JSON.parse(readFileSync(input, 'utf8'));
        if (name.endsWith('.html') && !/<html\b/i.test(readFileSync(input, 'utf8'))) {
            throw new Error('Invalid HTML: ' + name);
        }
        mkdirSync(dirname(output), { recursive: true });
        copyFileSync(input, output);
    }
    return publicPaths.length;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    if (process.argv.length !== 3) throw new Error('Expected a new output directory');
    console.log('Staged Pages assets:', stagePages(resolve(process.argv[2])));
}
