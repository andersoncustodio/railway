import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ErrorDetail } from '../src/error-detail';

describe('ErrorDetail', () => {
    it('creates an instance with required fields', () => {
        const err = ErrorDetail.from({ code: 'required', message: 'Field is required' });
        assert.equal(err.code, 'required');
        assert.equal(err.message, 'Field is required');
        assert.equal(err.field, undefined);
        assert.equal(err.meta, undefined);
    });

    it('stores optional field and meta when provided', () => {
        const err = ErrorDetail.from({
            code: 'max_length',
            message: 'Too long',
            field: 'name',
            meta: { max: 10 },
        });
        assert.equal(err.field, 'name');
        assert.deepEqual(err.meta, { max: 10 });
    });

    it('throws when code is empty', () => {
        assert.throws(
            () => ErrorDetail.from({ code: '', message: 'any' }),
            /Code must be a non-empty string/
        );
    });

    it('throws when message is empty', () => {
        assert.throws(
            () => ErrorDetail.from({ code: 'required', message: '' }),
            /Message must be a non-empty string/
        );
    });
});
