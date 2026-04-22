import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ErrorCollector } from '../src/error-collector';
import { ErrorDetail } from '../src/error-detail';

describe('ErrorCollector', () => {
    it('starts empty', () => {
        const collector = ErrorCollector.create();
        assert.equal(collector.hasErrors(), false);
        assert.deepEqual(collector.errors(), []);
    });

    it('adds a single error', () => {
        const collector = ErrorCollector.create();
        collector.add(ErrorDetail.from({ code: 'required', message: 'Required' }));
        assert.equal(collector.hasErrors(), true);
        assert.equal(collector.errors().length, 1);
    });

    it('addAll appends multiple errors', () => {
        const collector = ErrorCollector.create();
        collector.addAll([
            ErrorDetail.from({ code: 'a', message: 'A' }),
            ErrorDetail.from({ code: 'b', message: 'B' }),
        ]);
        assert.equal(collector.errors().length, 2);
    });

    it('converts plain error-like objects via ErrorDetail.from', () => {
        const collector = ErrorCollector.create();
        collector.add({ code: 'invalid', message: 'Invalid' } as ErrorDetail);
        const first = collector.errors()[0];
        assert.ok(first instanceof ErrorDetail);
        assert.equal(first.code, 'invalid');
    });

    it('clear empties the collector', () => {
        const collector = ErrorCollector.create();
        collector.add(ErrorDetail.from({ code: 'x', message: 'x' }));
        collector.clear();
        assert.equal(collector.hasErrors(), false);
    });
});
