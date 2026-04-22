import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpStatus } from '../src/http-status';

describe('HttpStatus', () => {
    it('exposes standard success codes', () => {
        assert.equal(HttpStatus.OK, 200);
        assert.equal(HttpStatus.CREATED, 201);
        assert.equal(HttpStatus.NO_CONTENT, 204);
    });

    it('exposes standard client error codes', () => {
        assert.equal(HttpStatus.BAD_REQUEST, 400);
        assert.equal(HttpStatus.UNAUTHORIZED, 401);
        assert.equal(HttpStatus.FORBIDDEN, 403);
        assert.equal(HttpStatus.NOT_FOUND, 404);
        assert.equal(HttpStatus.CONFLICT, 409);
        assert.equal(HttpStatus.UNPROCESSABLE_CONTENT, 422);
        assert.equal(HttpStatus.TOO_MANY_REQUESTS, 429);
    });

    it('exposes standard server error codes', () => {
        assert.equal(HttpStatus.INTERNAL_SERVER_ERROR, 500);
        assert.equal(HttpStatus.BAD_GATEWAY, 502);
        assert.equal(HttpStatus.SERVICE_UNAVAILABLE, 503);
    });
});
