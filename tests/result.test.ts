import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Result } from '../src/result';
import { ErrorDetail } from '../src/error-detail';
import { ErrorCollector } from '../src/error-collector';
import { HaltError } from '../src/halt-error';

describe('Result.ok', () => {
    it('wraps a value', () => {
        const r = Result.ok(42);
        assert.equal(r.isOk(), true);
        assert.equal(r.isErr(), false);
        if (r.isOk()) {
            assert.equal(r.value, 42);
        }
    });

    it('supports undefined value', () => {
        const r = Result.ok();
        assert.equal(r.isOk(), true);
    });

    it('unwrap returns the value', () => {
        const r = Result.ok('hello');
        assert.equal(r.unwrap(), 'hello');
    });
});

describe('Result.err', () => {
    it('wraps errors and is Err', () => {
        const r = Result.err([ErrorDetail.from({ code: 'x', message: 'x' })]);
        assert.equal(r.isOk(), false);
        assert.equal(r.isErr(), true);
    });

    it('throws when created with empty errors', () => {
        assert.throws(
            () => Result.err([]),
            /Result.err must be called with at least one error/
        );
    });

    it('firstError returns the first ErrorDetail', () => {
        const first = ErrorDetail.from({ code: 'a', message: 'First' });
        const second = ErrorDetail.from({ code: 'b', message: 'Second' });
        const r = Result.err([first, second]);
        if (r.isErr()) {
            assert.equal(r.firstError, first);
        }
    });

    it('unwrap without collector throws HaltError', () => {
        const r = Result.err([ErrorDetail.from({ code: 'x', message: 'msg' })]);
        assert.throws(() => r.unwrap(), HaltError);
    });

    it('unwrap with collector accumulates errors and returns undefined', () => {
        const collector = ErrorCollector.create();
        const r = Result.err([
            ErrorDetail.from({ code: 'a', message: 'A', field: 'name' }),
            ErrorDetail.from({ code: 'b', message: 'B', field: 'age' }),
        ]);
        const value = r.unwrap(collector);
        assert.equal(value, undefined);
        assert.equal(collector.errors().length, 2);
    });

    it('unwrap with fieldMapper remaps field names', () => {
        const collector = ErrorCollector.create();
        const r = Result.err([ErrorDetail.from({ code: 'x', message: 'x', field: 'sku' })]);
        r.unwrap(collector, (field) => `items[0].${field}`);
        assert.equal(collector.errors()[0].field, 'items[0].sku');
    });

    it('fieldMapper is skipped when error has no field', () => {
        const collector = ErrorCollector.create();
        const r = Result.err([ErrorDetail.from({ code: 'x', message: 'x' })]);
        r.unwrap(collector, () => 'mapped');
        assert.equal(collector.errors()[0].field, undefined);
    });
});
