import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HaltError } from '../src/halt-error';
import { HttpStatus } from '../src/http-status';
import { ErrorDetail } from '../src/error-detail';

describe('HaltError', () => {
    it('creates with default status 422', () => {
        const err = HaltError.from({ code: 'validation_error', message: 'Invalid' });
        assert.equal(err.status, HttpStatus.UNPROCESSABLE_CONTENT);
        assert.equal(err.code, 'validation_error');
        assert.equal(err.message, 'Invalid');
        assert.equal(err.name, 'HaltError');
    });

    it('accepts explicit status, errors and meta', () => {
        const details = [ErrorDetail.from({ code: 'required', message: 'Required' })];
        const err = HaltError.from({
            status: HttpStatus.NOT_FOUND,
            code: 'not_found',
            message: 'Gone',
            errors: details,
            meta: { id: '1' },
        });
        assert.equal(err.status, HttpStatus.NOT_FOUND);
        assert.deepEqual(err.errors, details);
        assert.deepEqual(err.meta, { id: '1' });
    });

    it('is an instance of Error', () => {
        const err = HaltError.from({ code: 'x', message: 'x' });
        assert.ok(err instanceof Error);
    });

    it('toJSON excludes status (lives in HTTP header)', () => {
        const err = HaltError.from({ code: 'x', message: 'msg' });
        const json = err.toJSON();
        assert.equal('status' in json, false);
        assert.equal(json.code, 'x');
        assert.equal(json.message, 'msg');
    });
});
