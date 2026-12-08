# TypeScript Design Decisions

This document records five important TypeScript decisions made during the Movie Library project, along with the alternatives considered.

## 1. Enabling Strict Mode

**Decision:** Enabled strict: true in tsconfig.json.

**Reason:**

Strict mode enables a set of stricter type-checking rules. It helps identify potential errors during development instead of allowing them to appear at runtime.

It also helps identify issues such as implicit any types and possible null or undefined values.

**Alternatives considered:**

- Keeping strict mode disabled.
- Enabling individual strict compiler options separately.

**Why this decision was made:**

Enabling strict mode provides stronger type safety across the project and encourages explicit and reliable type definitions.

## 2. Using Generics

**Decision:** Used generics to create reusable and type-safe structures in the state management system and router.

Examples from the project include:

- Reducer<State, Action>
- Dispatch<Action>
- Store<State, Action>
- Middleware<State, Action>
- createStore<State, Action>()
- createRouter<TComponent>()

**Reason:**

Generics allow functions, interfaces, and types to work with different data types while preserving type information.

For example, the createStore function accepts a state type and an action type instead of being restricted to one specific application.

```typescript
export function createStore<State, Action>(
    initialState: State,
    reducer: Reducer<State, Action>,
    middlewares: Middleware<State, Action>[] = []
): Store<State, Action>
```

**Alternatives considered:**

- Using any for state and action values.
- Creating separate store implementations for different state types.
- Using fixed types instead of reusable generic types.

**Why this decision was made:**

Generics make the store reusable while maintaining type safety. The same approach allows the router to work with different component types.

## 3. Using Discriminated Unions

**Decision:** Used a discriminated union for the AppAction type in main.ts.

The AppAction type represents the different actions supported by the application.

```typescript
export type AppAction =
    | {
        type: "SET_ROUTE";
        payload: RouteState;
    }
    | {
        type: "ADD_MOVIE";
        payload: Movie;
    }
    | {
        type: "UPDATE_MOVIE";
        payload: Movie;
    }
    | {
        type: "DELETE_MOVIE";
        payload: string;
    }
    | {
        type: "UPDATE_SETTINGS";
        payload: Partial<AppState["settings"]>;
    }
    | {
        type: "SET_LOADING";
        payload: boolean;
    }
    | {
        type: "SET_ERROR";
        payload: string | null;
    };
```

**Reason:**

A discriminated union allows TypeScript to identify the specific action using the common type property.

Each action has its own payload type.

For example:

- ADD_MOVIE requires a Movie payload.
- UPDATE_MOVIE requires a Movie payload.
- DELETE_MOVIE requires a string payload.
- UPDATE_SETTINGS requires a partial settings object.
- SET_LOADING requires a boolean payload.
- SET_ERROR accepts a string or null payload.

The reducer uses the action type to determine which operation should be performed.

**Alternatives considered:**

- Using one interface with optional payload properties.
- Using any for action payloads.
- Defining unrelated action types without a common discriminant.

**Why this decision was made:**

Discriminated unions provide better type safety and make action handling clearer. They also allow TypeScript to narrow the action type based on its type property.

## 4. Using Unknown for Untrusted Data

**Decision:** Used unknown when handling errors and data retrieved from localStorage.

Examples from store.ts include:

```typescript
catch (error: unknown) {
    console.error("Unable to save application state:", error);
}
```

The project also parses saved JSON as unknown:

```typescript
const parsedState: unknown = JSON.parse(savedState);
```

**Reason:**

Data received from external sources or browser storage cannot always be trusted to match the expected application types.

The unknown type requires the value to be checked before it is used in a more specific way.

The isRecord function checks whether a value is a non-null object and is not an array.

```typescript
function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object"
        && value !== null
        && !Array.isArray(value);
}
```

**Alternatives considered:**

- Using any for parsed JSON data.
- Assuming stored data always matches the expected application state.
- Using type assertions without checking the value.

**Why this decision was made:**

Using unknown encourages safer handling of untrusted data and prevents unsafe operations without checking the value first.

## 5. Using Path Aliases and Type-Only Imports

**Decision:** Configured path aliases and used type-only imports to organize module dependencies.

The tsconfig.json file defines the following aliases:

```json
{
    "compilerOptions": {
        "baseUrl": ".",
        "paths": {
            "@components/*": ["js/components/*"],
            "@utils/*": ["js/*"]
        }
    }
}
```

The application uses these aliases in imports:

```typescript
import { Card } from "@components/Card.js";
import { createStore } from "@utils/store.js";
```

The project also uses type-only imports:

```typescript
import type { Movie } from "./movieData.js";
import type { Dispatch } from "@utils/store.js";
```

**Reason:**

Path aliases make imports shorter and easier to read.

Type-only imports clearly distinguish types used during compilation from values required at runtime.

**Alternatives considered:**

- Using long relative import paths.
- Using regular imports for both runtime values and types.
- Reorganizing the project folders to avoid aliases.

**Why this decision was made:**

Path aliases improve import readability, while type-only imports make dependencies clearer.

However, TypeScript's paths configuration does not automatically rewrite aliases in compiled JavaScript.

To solve this deployment issue, tsc-alias was added to the project and included in the deployment build process. It converts the configured aliases into relative imports that the browser can resolve.

## Conclusion

These decisions were made to improve type safety, reusability, readability, and maintainability throughout the TypeScript project.

The use of strict mode, generics, discriminated unions, unknown, path aliases, and type-only imports helps create a more reliable and maintainable application.
