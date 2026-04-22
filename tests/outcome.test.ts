import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Outcome } from '../src/outcome';
import { HttpStatus } from '../src/http-status';
import { ErrorDetail } from '../src/error-detail';
import { HaltError } from '../src/halt-error';

describe('Outcome.ok', () => {
    it('defaults status to 200 OK', () => {
        const o = Outcome.ok();
        assert.equal(o.status, HttpStatus.OK);
        assert.equal(o.isOk(), true);
        assert.equal(o.isErr(), false);
    });

    it('carries data, meta and includes', () => {
        const o = Outcome.ok<{
            data: { id: number };
            meta: { total: number };
        }>({
            status: HttpStatus.CREATED,
            data: { id: 1 },
            meta: { total: 10 },
        });
        assert.equal(o.status, HttpStatus.CREATED);
        assert.deepEqual(o.data, { id: 1 });
        assert.deepEqual(o.meta, { total: 10 });
    });

    it('unwrap returns data and meta on success', () => {
        const o = Outcome.ok<{ data: number; meta: { n: number } }>({
            data: 42,
            meta: { n: 1 },
        });
        const { data, meta } = o.unwrap();
        assert.equal(data, 42);
        assert.deepEqual(meta, { n: 1 });
    });
});

describe('Outcome.err', () => {
    it('defaults status to 422 Unprocessable Content', () => {
        const o = Outcome.err();
        assert.equal(o.status, HttpStatus.UNPROCESSABLE_CONTENT);
        assert.equal(o.isErr(), true);
        assert.equal(o.isOk(), false);
    });

    it('carries code, message and errors', () => {
        const errors = [ErrorDetail.from({ code: 'required', message: 'Required' })];
        const o = Outcome.err({
            status: HttpStatus.CONFLICT,
            code: 'duplicate',
            message: 'Already exists',
            errors,
        });
        assert.equal(o.status, HttpStatus.CONFLICT);
        assert.equal(o.code, 'duplicate');
        assert.deepEqual(o.errors, errors);
    });

    it('unwrap throws HaltError on failure', () => {
        const o = Outcome.err({ code: 'x', message: 'msg' });
        assert.throws(() => o.unwrap(), HaltError);
    });
});

describe('Outcome.unexpected', () => {
    it('returns 500 with generic message', () => {
        const o = Outcome.unexpected();
        assert.equal(o.status, HttpStatus.INTERNAL_SERVER_ERROR);
        assert.equal(o.code, 'internal_server_error');
        assert.ok(o.message && o.message.length > 0);
    });
});

describe('Outcome.toJSON', () => {
    it('serializes expected shape', () => {
        const o = Outcome.ok<{ data: { id: number } }>({ data: { id: 1 } });
        const json = o.toJSON();
        assert.deepEqual(json.data, { id: 1 });
        assert.equal('status' in json, false);
    });
});
