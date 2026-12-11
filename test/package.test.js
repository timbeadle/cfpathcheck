import { execSync } from 'node:child_process';
import { expect } from 'chai';
import { describe, it } from 'mocha';

describe('package', () => {
	it('includes fixture .cfm files but not .tmp files', function () {
		this.timeout(30_000);

		const output = execSync('npm pack --dry-run --json 2>&1', {
			encoding: 'utf8',
		});

		// Npm may print lifecycle output before JSON; extract the JSON payload.
		const jsonStart = output.indexOf('{');
		const jsonStartArray = output.indexOf('[');
		const start = jsonStart === -1
			? jsonStartArray
			: (jsonStartArray === -1
				? jsonStart
				: Math.min(jsonStart, jsonStartArray));

		expect(start, `expected JSON in npm pack output:\n${output}`).to.not.equal(-1);

		const payload = JSON.parse(output.slice(start));
		const pkg = Array.isArray(payload) ? payload[0] : (payload.cfpathcheck ?? Object.values(payload)[0]);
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
	});
});
