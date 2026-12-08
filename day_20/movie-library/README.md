# Movie Library – TypeScript SPA

## Project Overview

Movie Library is a Single Page Application (SPA) built using TypeScript, HTML, and CSS. It allows users to browse movies, view movie details, manage their movie lists, and update application settings.

The application uses client-side routing and centralized state management to handle navigation and application data. It supports CRUD operations for movies and browser-based data persistence using localStorage.

## Live Demo

[Movie Library – Live Demo](https://erin-eldho.github.io/phase-1-week-4/home)

## Tech Stack

- TypeScript 5.9.3
- JavaScript (compiled from TypeScript)
- HTML5
- CSS3
- Node.js
- npm
- Jest
- ts-jest
- ESLint
- Git and GitHub
- GitHub Actions
- GitHub Pages
- tsc-alias

## TypeScript Features Used

The project uses the following TypeScript features:

- **Strict Type Checking:** Enabled through `strict: true` in `tsconfig.json` to identify potential type-related errors during development.
- **Interfaces and Type Aliases:** Used to define structured objects and reusable types, including Movie, AppState, Store, Reducer, and AppAction.
- **Generics:** Used to create reusable, type-safe structures in the state management system and router, including `createStore<State, Action>()` and `createRouter<TComponent>()`.
- **Discriminated Unions:** Used in the AppAction type to represent different application actions through a common type property.
- **Type-Only Imports:** Uses `import type` when importing types that are not required at runtime.
- **Path Aliases:** Uses `@utils` and `@components` to simplify module imports.
- **Type Inference:** Allows TypeScript to determine types where explicit annotations are unnecessary.
- **Utility Types:** Uses `Partial` and `Record` to define flexible and structured object types.
- **Unknown Type:** Uses `unknown` when handling errors and data retrieved from localStorage.
- **Declaration Files:** Configures declaration generation through `declaration: true` in `tsconfig.json` to generate `.d.ts` files containing type information.

## Project Structure

```text
phase-1-week-4/
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy-pages.yml
│
└── day_20/
    └── movie-library/
        │
        ├── css/
        │   └── styles.css
        │
        ├── js/
        │   ├── components/
        │   │   ├── Button.ts
        │   │   ├── Card.ts
        │   │   └── Modal.ts
        │   │
        │   ├── pages/
        │   │   ├── detailPage.ts
        │   │   ├── homePage.ts
        │   │   ├── listPage.ts
        │   │   └── settingsPage.ts
        │   │
        │   ├── main.ts
        │   ├── movieData.ts
        │   ├── router.ts
        │   └── store.ts
        │
        ├── tests/
        │   ├── homePage.test.ts
        │   ├── listPage.test.ts
        │   ├── router.test.ts
        │   └── store.test.ts
        │
        ├── .gitignore
        ├── 404.html
        ├── ARCHITECTURE.md
        ├── eslint.config.js
        ├── index.html
        ├── jest.config.cjs
        ├── MIGRATION_LOG.md
        ├── package.json
        ├── package-lock.json
        ├── README.md
        ├── tsconfig.json
        └── TYPESCRIPT_DECISIONS.md
```

## How to Run the Project

### 1. Clone the repository

```bash
git clone https://github.com/Erin-Eldho/phase-1-week-4.git
```

### 2. Navigate to the project directory

```bash
cd phase-1-week-4/day_20/movie-library
```

### 3. Install dependencies

```bash
npm install
```

### 4. Compile TypeScript

```bash
npx tsc --declaration false
```

This compiles the TypeScript files into JavaScript files inside the `dist/` directory.

### 5. Resolve Path Aliases

```bash
npx tsc-alias
```

This replaces the configured TypeScript path aliases with relative imports in the compiled JavaScript files.

### 6. Prepare the application for local testing

The HTML entry point expects the compiled JavaScript files inside the `js/` directory. However, TypeScript generates them inside `dist/js/`.

Create a separate `_site` directory to prepare the application files without mixing generated JavaScript files with the original TypeScript source files.

Run these commands in PowerShell from the `movie-library` directory:

```powershell
New-Item -ItemType Directory -Force _site/js

Copy-Item index.html, 404.html _site/

Copy-Item css _site/ -Recurse -Force

Copy-Item dist/js/* _site/js/ -Recurse -Force
```

The `_site` directory will contain the files required to run the application:

```text
_site/
├── css/
│   └── styles.css
├── js/
│   ├── components/
│   ├── pages/
│   ├── main.js
│   ├── movieData.js
│   ├── router.js
│   └── store.js
├── index.html
└── 404.html
```

### 7. Run the application

Open the `_site` folder in VS Code and launch `index.html` using the Live Server extension.

The application will load using the compiled JavaScript files.

## How to Run Tests

Run all Jest tests:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:coverage
```

The coverage report helps identify how much of the application logic is covered by tests.

## How to Type-Check

Run the TypeScript compiler without generating JavaScript or declaration files:

```bash
npx tsc --noEmit
```

Run strict type-checking:

```bash
npx tsc --strict --noEmit
```

## Code Quality Checks

Run ESLint:

```bash
npm run lint
```

The GitHub Actions CI workflow automatically runs the following checks:

1. TypeScript type checking.
2. ESLint.
3. Jest tests with coverage.

## Deployment

The application is deployed using GitHub Pages.

The deployment workflow is configured in `.github/workflows/deploy-pages.yml`.

The workflow:

1. Installs project dependencies.
2. Compiles TypeScript files.
3. Uses `tsc-alias` to convert configured path aliases into relative imports.
4. Prepares the required HTML, CSS, and compiled JavaScript files inside the `_site` deployment directory.
5. Uploads the deployment artifact.
6. Deploys the application using GitHub Pages.

## Testing

The project includes Jest tests for:

- Home page
- List page
- Router
- State management

All 41 tests across four test suites passed during the final CI verification.

The `router.ts` and `store.ts` files achieved 100% statement, branch, function, and line coverage.

## Author

Erin Eldho
