import { ErrorCollector } from './error-collector';
import { ErrorDetail } from './error-detail';
import { HaltError } from './halt-error';

/** @internal Use {@link Result.ok} to create instances. */
class Ok<T> {
    readonly value: T;

    constructor(value: T) {
        this.value = value;
    }

    isOk(): this is Ok<T> {
        return true;
    }

    isErr(): this is Err {
        return false;
    }

    unwrap(): T {
        return this.value;
    }
}

/** @internal Use {@link Result.err} to create instances. */
class Err {
    readonly errors: [ErrorDetail, ...ErrorDetail[]];

    constructor(errors: [ErrorDetail, ...ErrorDetail[]]) {
        this.errors = errors;
    }

    isOk(): this is Ok<never> {
        return false;
    }

    isErr(): this is Err {
        return true;
    }

    get firstError(): ErrorDetail {
        return this.errors[0];
    }

    /** Collects errors into an {@link ErrorCollector} or throws {@link HaltError} if none provided. */
    unwrap(errorCollector?: ErrorCollector, fieldMapper?: (field: string) => string): never {
        if (errorCollector) {
            this.errors.forEach((error) => {
                const field = fieldMapper && error.field ? fieldMapper(error.field) : error.field;
                errorCollector.add({
                    code: error.code,
                    field,
                    message: error.message,
                    meta: error.meta,
                });
            });

            return undefined as never;
        }

        throw HaltError.from({
            code: 'operation_failed',
            message: 'The operation could not be completed.',
            errors: this.errors,
        });
    }
}

/**
 * Discriminated union for domain operations: success (`value`) or failure (`errors`).
 *
 * Unlike {@link Outcome} (API responses with HTTP status), `Result` is for internal domain logic.
 */
export type Result<T> = Ok<T> | Err;

/** Factory for creating {@link Result} instances. */
export const Result = {
    /** Creates a success result wrapping the given value. */
    ok<T>(value?: T): Ok<T> {
        return new Ok(value as T);
    },

    /** Creates a failure result. Throws if `errors` is empty. */
    err(errors: ErrorDetail[]): Err {
        if (errors.length === 0) {
            throw new Error('Result.err must be called with at least one error.');
        }

        return new Err(errors as [ErrorDetail, ...ErrorDetail[]]);
    },
};
