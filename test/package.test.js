import { execFileSync } from 'node:child_process';
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from 'chai';
import {
	after,
	before,
	describe,
	it,
} from 'mocha';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '..');

// eslint-disable-next-line unicorn/name-replacements
const tmpFilePaths = [
	'fixtures/package-test.tmp',
	'fixtures/WEB-INF/package-test.tmp',
].map((filePath) => path.join(repoRoot, filePath));

describe('package', () => {
	before(() => {
		for (const filePath of tmpFilePaths) {
			writeFileSync(filePath, '');
		}
	});

	after(() => {
		for (const filePath of tmpFilePaths) {
			if (existsSync(filePath)) {
				unlinkSync(filePath);
			}
		}
	});

	it('includes fixture .cfm files but does not include .tmp files', () => {
		const options = { cwd: repoRoot, encoding: 'utf8', timeout: 30_000 };
		const npmCli = process.env.npm_execpath;
		const output = npmCli
			? execFileSync(process.execPath, [npmCli, 'pack', '--dry-run', '--json', '--ignore-scripts'], options)
			: execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], options);

		const payload = JSON.parse(output.trim());
		const pkg = Array.isArray(payload) ? payload[0] : (payload.cfpathcheck ?? Object.values(payload)[0]);

		expect(pkg?.files, 'unexpected npm pack --json output').to.be.an('array');

		const files = pkg.files.map((file) => file.path);

		const fixtureFiles = files.filter((file) => file.startsWith('fixtures/'));
		const cfmFiles = fixtureFiles.filter((file) => file.endsWith('.cfm'));
		// eslint-disable-next-line unicorn/name-replacements
		const tmpFiles = fixtureFiles.filter((file) => file.endsWith('.tmp'));

		expect(cfmFiles).to.include.members([
			'fixtures/test-script.cfm',
			'fixtures/test-template.cfm',
			'fixtures/valid.cfm',
			'fixtures/WEB-INF/ignored.cfm',
		]);
		// eslint-disable-next-line no-unused-expressions
		expect(tmpFiles, 'expected published package to exclude fixture .tmp files').to.be.empty;
	}, { timeout: 30_000 });
});
