import { ErrorDetail } from './error-detail';
import { HttpStatus } from './http-status';

/** Structured exception for the Railway Pattern error track. Carries status, code, message, and errors. */
export class HaltError extends Error {
    override readonly name = 'HaltError';
    readonly status: HttpStatus;
    readonly code: string;
    override readonly message: string;
    readonly errors?: ErrorDetail[];
    readonly meta?: Record<string, any>;

    /**
     * @internal
     * Use {@link HaltError.from} factory method instead.
     */
    protected constructor(props: HaltErrorProps) {
        super(props.message);
        this.status = props.status ?? HttpStatus.UNPROCESSABLE_CONTENT;
        this.code = props.code;
        this.message = props.message;
        this.errors = props.errors;
        this.meta = props.meta;
    }

    /** Creates a new instance. Defaults to `422 Unprocessable Content`. */
    static from(params: HaltErrorProps): HaltError {
        return new HaltError(params);
    }

    /** JSON serialization. `status` excluded (belongs in the HTTP response header). */
    toJSON(): Record<string, any> {
        return {
            code: this.code,
            message: this.message,
            errors: this.errors,
            meta: this.meta,
        };
    }
}

/** @internal */
type HaltErrorProps = {
    status?: HttpStatus;
    code: string;
    message: string;
    errors?: ErrorDetail[];
    meta?: Record<string, any>;
};
