import path from 'node:path';
import { expect } from 'chai';
import { describe, it } from 'mocha';
import * as utils from '../lib/utils.js';

describe('utils', () => {
	describe('containsObject', () => {
		it('is a function', () => {
			expect(utils.containsObject).to.be.an.instanceOf(Function);
		});

		it('returns true when object is found in array', () => {
			const needle = {
				foo: 'bar',
				baz: 'quux',
			};

			const haystack = [
				{
					foo: 'bar',
					baz: 'quux',
				},
			];

			expect(utils.containsObject(needle, haystack)).to.be.true; // eslint-disable-line no-unused-expressions
		});

		it('returns true when the object is not the first item in the array', () => {
			const needle = {
				foo: 'bar',
				baz: 'quux',
			};

			const haystack = [
				{
					bar: 'foo',
					quux: 'baz',
				},
				{
					foo: 'bar',
					baz: 'quux',
				},
			];

			expect(utils.containsObject(needle, haystack)).to.be.true; // eslint-disable-line no-unused-expressions
		});

		it('returns false when object is not found in array', () => {
			const needle = {
				foo: 'bar',
				baz: 'quux',
			};

			const haystack = [
				{
					bar: 'foo',
					quux: 'baz',
				},
			];

			expect(utils.containsObject(needle, haystack)).to.be.false; // eslint-disable-line no-unused-expressions
		});

		it('returns false when the array is empty', () => {
			const needle = {
				foo: 'bar',
			};

			expect(utils.containsObject(needle, [])).to.be.false; // eslint-disable-line no-unused-expressions
		});
	});

	describe('checkIsXMLFile', () => {
		it('is a function', () => {
			expect(utils.checkIsXMLFile).to.be.an.instanceOf(Function);
		});

		it('returns true when an XML prolog is found', () => {
			const result = utils.checkIsXMLFile('<?xml version="1.0"?>');

			expect(result).to.be.true; // eslint-disable-line no-unused-expressions
		});

		it('returns true when an XML content-type is found', () => {
			const result = utils.checkIsXMLFile('<foo type="text/xml">');

			expect(result).to.be.true; // eslint-disable-line no-unused-expressions
		});

		it('returns true when an upper-case XML content-type is found', () => {
			const result = utils.checkIsXMLFile('<foo TYPE="TEXT/XML">');

			expect(result).to.be.true; // eslint-disable-line no-unused-expressions
		});

		it('returns false when neither an XML prolog nor content-type is found', () => {
			const result = utils.checkIsXMLFile('<issues>');

			expect(result).to.be.false; // eslint-disable-line no-unused-expressions
		});
	});

	describe('matchAll', () => {
		it('is a function', () => {
			expect(utils.matchAll).to.be.an.instanceOf(Function);
		});

		it('returns an array', () => {
			const line = '\t\t\t<foo:bar x="y" />';
			const result = utils.matchAll(line, /<[\dA-Za-z]+:/gv);

			expect(result).to.be.an.instanceOf(Array);
		});

		it('finds matches when regex is global', () => {
			const line = '\t\t\t<foo:bar x="y" /><biz:bosh />';
			const result = utils.matchAll(line, /<[\dA-Za-z]+:/gv);

			expect(result.length).to.equal(2);
		});

		it('finds one match when regex is not global', () => {
			const line = '\t\t\t<foo:bar x="y" />';
			const result = utils.matchAll(line, /<[\dA-Za-z]+:/v);

			expect(result.length).to.equal(1);
		});

		it('returns an empty array when there are no matches', () => {
			const result = utils.matchAll('<cfset foo = "bar" />', /<[\dA-Za-z]+:/gv);

			expect(result).to.deep.equal([]);
		});

		it('returns named capture groups for each match', () => {
			const line = '\t\t\t<foo:bar x="y" /><biz:bosh />';
			const [first, second] = utils.matchAll(line, /<(?<namespace>[\dA-Za-z]+):/gv);

			expect(first.groups.namespace).to.equal('foo');
			expect(second.groups.namespace).to.equal('biz');
		});
	});

	describe('normalisePath', () => {
		it('is a function', () => {
			expect(utils.normalisePath).to.be.an.instanceOf(Function);
		});

		it('resolves a relative path to an absolute path', () => {
			const actual = utils.normalisePath('./fixtures/test-template.cfm');

			expect(actual).to.equal(path.resolve('./fixtures/test-template.cfm'));
		});

		it('returns an absolute path unchanged', () => {
			const filePath = path.resolve('./fixtures/test-template.cfm');

			expect(utils.normalisePath(filePath)).to.equal(filePath);
		});
	});
});
