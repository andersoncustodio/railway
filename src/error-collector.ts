import { ErrorDetail } from './';

/** Accumulates validation errors for batch processing instead of failing on the first error. */
export class ErrorCollector {
    private readonly _errors: ErrorDetail[] = [];

    private constructor() {}

    /** Creates a new empty collector. */
    static create(): ErrorCollector {
        return new ErrorCollector();
    }

    /** Adds a single error. Accepts `ErrorDetail` or a plain object (auto-converted). */
    add(error: ErrorDetail): void {
        if (!(error instanceof ErrorDetail)) {
            this._errors.push(ErrorDetail.from(error));
            return;
        }
        this._errors.push(error);
    }

    /** Adds multiple errors at once. */
    addAll(errors: ErrorDetail[]): void {
        errors.forEach((error) => this.add(error));
    }

    /** Returns `true` if at least one error has been collected. */
    hasErrors(): boolean {
        return this._errors.length > 0;
    }

    /** Returns all collected errors. */
    errors(): ErrorDetail[] {
        return this._errors;
    }

    /** Removes all collected errors. */
    clear(): void {
        this._errors.length = 0;
    }
}
