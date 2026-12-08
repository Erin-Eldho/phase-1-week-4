# Movie Library – Application Architecture

## Overview

The Movie Library application follows a modular Single Page Application (SPA) architecture.

The application is divided into separate modules for routing, state management, movie data, page rendering, and reusable UI components. Each module has a specific responsibility, making the application easier to maintain, test, and extend.

## Architecture Diagram

```mermaid
flowchart TD
    A["index.html"] --> B["main.ts"]

    B --> C["router.ts"]
    B --> D["store.ts"]
    B --> E["movieData.ts"]
    B --> F["Page Modules"]

    C --> G["Route Registration and Navigation"]

    F --> H["homePage.ts"]
    F --> I["listPage.ts"]
    F --> J["detailPage.ts"]
    F --> K["settingsPage.ts"]

    H --> L["Card.ts"]
    I --> L
    I --> M["Button.ts"]
    J --> M
    J --> N["Modal.ts"]

    D --> O["Application State"]
    O --> P["Reducer"]
    D --> Q["Storage Middleware"]
    Q --> R["Browser localStorage"]

    S["Jest Tests"] --> C
    S --> D
    S --> H
    S --> I
```

## Main Modules

### 1. Entry Point – main.ts

Location: js/main.ts

The main.ts file acts as the entry point of the application.

Responsibilities:

- Imports and connects the application modules.
- Defines the RouteState and AppState interfaces.
- Defines the PageComponent type.
- Defines the AppAction discriminated union.
- Initializes the application state.
- Defines the reducer to handle application actions.
- Creates the application store and router.
- Registers application routes.
- Renders the appropriate page based on the current route.
- Handles application initialization and navigation events.

The application registers the following routes:

- /home
- /list
- /detail/:id
- /settings

### 2. Routing – router.ts

Location: js/router.ts

The router.ts module handles client-side navigation.

Responsibilities:

- Registers application routes.
- Matches the current URL with registered routes.
- Extracts route parameters.
- Handles navigation using the browser History API.
- Handles browser back and forward navigation through popstate events.
- Dispatches route information to the application store.
- Handles unknown routes.

The router uses generics to support different page component types.

### 3. State Management – store.ts

Location: js/store.ts

The store.ts module implements centralized application state management.

Responsibilities:

- Defines generic types for Reducer, Dispatch, Store, and Middleware.
- Creates the application store.
- Maintains the current application state.
- Dispatches actions to the reducer.
- Notifies subscribed listeners when the state changes.
- Supports middleware execution.
- Saves application state to localStorage.
- Loads previously saved application state.

The store uses generics to maintain type safety while allowing different state and action types.

### 4. Movie Data – movieData.ts

Location: js/movieData.ts

The movieData.ts module contains the movie information used by the application.

Responsibilities:

- Defines the Movie interface.
- Stores the initial movie data.
- Provides the getMovieById() function to retrieve a movie using its ID.

The Movie interface defines the following properties:

- id
- title
- year
- genre
- rating
- description

### 5. Page Modules

The page modules are located inside js/pages/.

| Module | Responsibility |
|---|---|
| homePage.ts | Displays the home page and featured movies. |
| listPage.ts | Displays the movie list and handles adding and deleting movies. |
| detailPage.ts | Displays individual movie details and handles movie editing and deletion. |
| settingsPage.ts | Displays application settings and handles the dark mode toggle. |

### 6. Reusable Components

The reusable UI components are located inside js/components/.

| Component | Responsibility |
|---|---|
| Button.ts | Creates reusable button elements. |
| Card.ts | Displays movie information using a reusable card component. |
| Modal.ts | Creates reusable modal elements. |

These components help avoid repeating common UI implementation across the application.

### 7. Testing

The tests are located inside the tests/ directory.

| Test File | Purpose |
|---|---|
| homePage.test.ts | Tests home page functionality. |
| listPage.test.ts | Tests movie list functionality. |
| router.test.ts | Tests routing behavior. |
| store.test.ts | Tests state management functionality. |

Jest is used as the testing framework, with ts-jest for TypeScript support.

## Application State and Actions

The application state is defined through the AppState interface in main.ts.

It contains:

- route
- movies
- settings
- loading
- error

The application uses the AppAction discriminated union to define supported actions.

The action types are:

- SET_ROUTE
- ADD_MOVIE
- UPDATE_MOVIE
- DELETE_MOVIE
- UPDATE_SETTINGS
- SET_LOADING
- SET_ERROR

The reducer receives the current state and an action, then returns the updated state.

## Application Flow

1. The browser loads index.html.
2. The HTML file loads the compiled JavaScript entry point.
3. main.ts initializes the application.
4. The saved application state is loaded from localStorage when available.
5. The store is created with the initial state, reducer, and storage middleware.
6. The router is created and the application routes are registered.
7. The router identifies the current route.
8. The corresponding page module renders the required content.
9. Reusable components are used where required.
10. The store manages application state changes.
11. The storage middleware saves updated state to localStorage.
12. The application re-renders when the store notifies its subscribers.

## State Persistence

The application uses browser localStorage to persist application state.

The storageMiddleware function saves the current store state after an action is dispatched.

The loadSavedState function retrieves previously saved state and merges it with the initial state.

This allows movie data and settings to remain available after refreshing the browser.

## Build and Deployment

The application uses TypeScript compilation to generate JavaScript output.

The deployment workflow performs the following steps:

1. Installs project dependencies.
2. Compiles TypeScript using the TypeScript compiler.
3. Runs tsc-alias to convert configured path aliases into relative imports.
4. Copies the required HTML, CSS, and compiled JavaScript files into the deployment directory.
5. Uploads the deployment artifact.
6. Deploys the application using GitHub Pages.

## Design Principles

- **Modularity:** Application responsibilities are separated into individual modules.
- **Reusability:** Common UI elements are implemented as reusable components.
- **Centralized State:** Application state is managed through a central store.
- **Type Safety:** TypeScript provides compile-time type checking.
- **Separation of Concerns:** Routing, state management, data, page rendering, and UI components are handled separately.
- **Testability:** Important application modules have dedicated Jest test files.
