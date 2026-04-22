/** A single validation error with optional field path and metadata. */
export class ErrorDetail {
    /** Machine-readable error code (e.g. `"required"`, `"invalid_format"`). */
    readonly code: string;

    /** The field path this error relates to (e.g. `"email"`, `"address.zipCode"`). */
    readonly field?: string;

    /** Human-readable error message suitable for display. */
    readonly message: string;

    /** Additional context about the error (constraints, actual values, etc). */
    readonly meta?: Record<string, unknown>;

    /**
     * @internal
     * Use {@link ErrorDetail.from} factory method instead.
     */
    private constructor(props: ErrorDetailProps) {
        this.code = props.code;
        this.message = props.message;

        if (props.field) {
            this.field = props.field;
        }

        if (props.meta) {
            this.meta = props.meta;
        }
    }

    /** Creates a new instance. Throws if `code` or `message` is empty. */
    static from(args: ErrorDetailProps): ErrorDetail {
        if (!args.code) {
            throw new Error('Code must be a non-empty string.');
        }

        if (!args.message) {
            throw new Error('Message must be a non-empty string.');
        }

        return new ErrorDetail(args);
    }
}

/** @internal */
interface ErrorDetailProps {
    code: string;
    field?: string;
    message: string;
    meta?: Record<string, unknown>;
}
