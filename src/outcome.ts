import { ErrorDetail } from './error-detail';
import { HaltError } from './halt-error';
import { HttpStatus } from './http-status';

/**
 * Railway Pattern outcome: either success (`data`) or failure (`code`, `message`, `errors`).
 *
 * Created via static factories {@link Outcome.ok}, {@link Outcome.err}, or {@link Outcome.unexpected}.
 *
 * @typeParam T - The output payload shape (extends {@link OutcomeOutput}).
 */
export class Outcome<T extends OutcomeOutput> {
    readonly status: HttpStatus;
    readonly code?: string;
    readonly message?: string;
    readonly data?: T['data'];
    readonly errors?: ErrorDetail[];
    readonly meta?: T['meta'];
    readonly includes?: T['includes'];

    /**
     * @internal
     * Use {@link Outcome.ok} or {@link Outcome.err} instead.
     */
    protected constructor(args: OutcomeProps<T>) {
        this.status = args.status;
        this.code = args.code;
        this.message = args.message;
        this.data = args.data;
        this.errors = args.errors;
        this.meta = args.meta;
        this.includes = args.includes;
    }

    isOk(): this is Outcome<T> & {
        data: T['data'];
        meta: T['meta'];
        code: undefined;
        errors: undefined;
    } {
        return this.status < 400;
    }

    isErr(): this is Outcome<T> & {
        code: string;
        message: string;
        errors: ErrorDetail[];
        meta: T['meta'];
        data: undefined;
    } {
        return this.status >= 400;
    }

    /** Creates a success outcome. Defaults to `200 OK`. */
    static ok<T extends OutcomeOutput>(
        args?: { status?: HttpStatus; message?: string } & T
    ): Outcome<T> {
        return new Outcome<T>({
            status: args?.status ?? HttpStatus.OK,
            message: args?.message,
            data: args?.data,
            meta: args?.meta,
            includes: args?.includes,
        });
    }

    /** Creates a failure outcome. Defaults to `422 Unprocessable Content`. */
    static err<T extends OutcomeOutput = OutcomeOutput>(args?: {
        status?: HttpStatus;
        code?: string;
        message?: string;
        errors?: ErrorDetail[];
        meta?: T['meta'];
    }): Outcome<T> {
        return new Outcome<T>({
            status: args?.status ?? HttpStatus.UNPROCESSABLE_CONTENT,
            code: args?.code,
            message: args?.message,
            errors: args?.errors,
            meta: args?.meta,
        });
    }

    /** Creates a `500 Internal Server Error` outcome for unhandled exceptions. */
    static unexpected<T extends OutcomeOutput>(): Outcome<T> {
        return new Outcome<T>({
            status: HttpStatus.INTERNAL_SERVER_ERROR,
            code: 'internal_server_error',
            message: 'An unexpected error occurred. Please try again later.',
        });
    }

    /** Returns `{ data, meta }` on success or throws {@link HaltError} on failure. */
    unwrap(): { data: T['data']; meta: T['meta'] } {
        if (this.isOk()) {
            return {
                data: this.data as T['data'],
                meta: this.meta as T['meta'],
            };
        }
        throw HaltError.from({
            status: this.status,
            code: this.code ?? 'error',
            message: this.message ?? 'The request could not be processed',
            errors: this.errors,
            meta: this.meta as Record<string, unknown>,
        });
    }

    /** JSON serialization. Called automatically by `JSON.stringify()`. */
    toJSON(): Record<string, any> {
        return {
            code: this.code,
            message: this.message,
            data: this.data,
            errors: this.errors,
            meta: this.meta,
            includes: this.includes,
        };
    }
}

/** @internal */
interface OutcomeProps<T extends OutcomeOutput> {
    readonly status: HttpStatus;
    readonly code?: string;
    readonly message?: string;
    readonly data?: T['data'];
    readonly errors?: ErrorDetail[];
    readonly meta?: T['meta'];
    readonly includes?: T['includes'];
}

/** Base interface for typed output payloads with optional data, meta, and includes. */
export interface OutcomeOutput {
    data?: unknown;
    meta?: unknown;
    includes?: Record<string, Record<string, unknown>>;
}

/** Empty payload for operations that return no data. */
export interface NoOutput extends OutcomeOutput {}
