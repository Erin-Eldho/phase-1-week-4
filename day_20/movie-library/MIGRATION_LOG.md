# TypeScript Migration Log
This document records the common TypeScript errors encountered while migrating the Week 4 Movie Library SPA from JavaScript to TypeScript, along with their causes and fixes.

## 1. Property Does Not Exist on Type

### Errors encountered
- **TS2339:** Property `closest` does not exist on type `EventTarget`.
- **TS2551:** Property `store` does not exist on type `Window`.
- **TS2339:** Property `router` does not exist on type `Window`.
- **TS2741:** Missing `onClick` property in component props used by the detail and list pages.

### Cause
- `event.target` is typed as `EventTarget`, which does not provide element-specific methods such as `closest()`.
- TypeScript's default `Window` interface does not contain application-specific properties such as `store` and `router`.
- The button component's declared props did not include the `onClick` callback expected by the pages.

### Fix
- Checked whether `event.target` was an instance of `Element` before accessing `closest()`.
- Added explicit typing for the application-specific `window.store` and `window.router` properties.
- Updated the button component's props to include the optional `onClick` callback.

## 2. Object Is Possibly Null

### Errors and issues encountered
- `event.target` can be null because its type is `EventTarget | null`.
- `FormData.get()` can return null when the requested form field does not exist.

### Cause
Some browser APIs return nullable values. TypeScript's strict null checking requires these possibilities to be handled before accessing properties or methods.

### Fix
- Used `event.target instanceof Element` to ensure the event target was a valid element before calling `closest()`. This also narrowed the type and handled the possibility of null.
- Handled potentially missing form values before using them as strings.
- Used appropriate type narrowing instead of blindly accessing nullable values.

## 3. Argument of Type X Is Not Assignable to Y

### Errors encountered
- **TS2322:** Button `type` values were incompatible with the expected button type.
- **TS2339:** Calling `.trim()` directly on the result of `FormData.get()` caused a type error because the returned value is `FormDataEntryValue | null`. The value could be a `File` or null rather than a string.

### Cause
The values passed to functions or used in operations did not match the types expected by TypeScript.

### Fix
- Defined an appropriate button type using the supported button type values.
- Converted form values safely into strings before calling string methods such as `.trim()`.
- Corrected the underlying type incompatibilities instead of suppressing TypeScript errors.

## 4. Final Verification
- Migrated all 11 application JavaScript files to TypeScript.
- Enabled `strict: true` in `tsconfig.json`.
- Ran `npx tsc --noEmit` and confirmed that compilation completed without errors.
- Checked the TypeScript application files for `any` occurrences; none were found.
- Configured Jest with ts-jest to run the existing JavaScript test files against the TypeScript application.
- Ran all 4 test suites successfully, with 34 tests passing.
- Achieved 100% statement, branch, function, and line coverage for `router.ts` and `store.ts`.
