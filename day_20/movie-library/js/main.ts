import { createStore, storageMiddleware, loadSavedState } from "@utils/store.js";
import { createRouter } from "@utils/router.js";
import { movies } from "./movieData.js";
import type { Movie } from "./movieData.js";
import type { Dispatch } from "@utils/store.js";
import { renderHomePage } from "./pages/homePage.js";
import { renderListPage } from "./pages/listPage.js";
import { renderDetailPage } from "./pages/detailPage.js";
import { renderSettingsPage } from "./pages/settingsPage.js";

/**
 * Defines the current routing information stored in application state.
 * Record<string, string> represents URL parameters as key-value pairs.
 * The component can be null when no matching route is found.
 */
interface RouteState {
    path: string;
    params: Record<string, string>;
    component: PageComponent | null;
}


/**
 * Defines the complete state structure of the Movie Library application.
 * It contains the current route, movie collection, application settings, loading status, and error information.
 */
export interface AppState {
    route: RouteState;
    movies: Movie[];
    settings: {
        darkMode: boolean;
    };
    loading: boolean;
    error: string | null;
}


/**
 * Defines the function signature shared by all application page components.
 * Each page receives the current application state, route parameters,
 * navigation function, and action dispatcher, and returns an HTML element.
 */
type PageComponent = (
    state: AppState,
    params: Record<string, string>,
    navigate: (path: string) => void,
    dispatch: Dispatch<AppAction>
) => HTMLElement;


/**
 * Defines all actions that can update the Movie Library application state.
 * This discriminated union uses the type property to identify each action
 * and determine the corresponding payload type.
 * It ensures that each action has the correct payload structure,
 * preventing invalid actions from being dispatched.
 */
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

const initialState: AppState = {
    route: {
        path: "",
        params: {},
        component: null
    },
    movies,
    settings: {
        darkMode: false
    },
    loading: false,
    error: null
};

function reducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
        case "SET_ROUTE":
            return {
                ...state,
                route: action.payload
            };

        case "ADD_MOVIE":
            return {
                ...state,
                movies: [...state.movies, action.payload],
                error: null
            };

        case "UPDATE_MOVIE":
            return {
                ...state,
                movies: state.movies.map((movie) =>
                    movie.id === action.payload.id
                        ? { ...movie, ...action.payload }
                        : movie
                ),
                error: null
            };

        case "DELETE_MOVIE":
            return {
                ...state,
                movies: state.movies.filter(
                    (movie) => movie.id !== action.payload
                ),
                error: null
            };

        case "UPDATE_SETTINGS":
            return {
                ...state,
                settings: {
                    ...state.settings,
                    ...action.payload
                }
            };

        case "SET_LOADING":
            return {
                ...state,
                loading: action.payload
            };

        case "SET_ERROR":
            return {
                ...state,
                error: action.payload
            };

        default:
            return state;
    }
}

const savedState = loadSavedState(initialState);
const store = createStore(savedState, reducer, [storageMiddleware()]);
const router = createRouter(store);

router.register("/home", renderHomePage);
router.register("/list", renderListPage);
router.register("/detail/:id", renderDetailPage);
router.register("/settings", renderSettingsPage);

function getAppElement(): HTMLElement {
    const element = document.querySelector<HTMLElement>("#app");
    if (!element) {
        throw new Error('Application element "#app" was not found.');
    }
    return element;
}
const appElement = getAppElement();

function renderApp(): void {
    const state = store.getState();
    const currentRoute = state.route;
    if (!currentRoute.component) {
        appElement.textContent = "404 - Page Not Found";
        return;
    }
    const page = currentRoute.component(
        state,
        currentRoute.params,
        router.navigate,
        store.dispatch
    );
    document.body.classList.toggle("dark-mode", state.settings.darkMode);
    appElement.replaceChildren(page);
}

store.subscribe(renderApp);
router.initRouter();

document.addEventListener("click", (event: MouseEvent) => {
    if (!(event.target instanceof Element)) {
        return;
    }
    const link = event.target.closest("[data-link]");
    if (!link) {
        return;
    }
    event.preventDefault();
    router.navigate(link.getAttribute("href") ?? "");
});

// browser-console testing.
Object.assign(window, { store, router });
