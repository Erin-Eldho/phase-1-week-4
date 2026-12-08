export type Reducer<State, Action> = (
    state: State,
    action: Action
) => State;

export type Dispatch<Action> = (action: Action) => Action;
export type Listener = () => void;

export interface Store<State, Action> {
    getState(): State;
    dispatch: Dispatch<Action>;
    subscribe(listener: Listener): () => void;
}

export type Middleware<State, Action> = (
    store: Store<State, Action>
) => (next: Dispatch<Action>) => Dispatch<Action>;

export function storageMiddleware(storageKey = "movie-library-state") {
    return function <State, Action>(
        store: Store<State, Action>
    ): (next: Dispatch<Action>) => Dispatch<Action> {
        return function (next: Dispatch<Action>): Dispatch<Action> {
            return function (action: Action): Action {
                const result = next(action);
                try {
                    localStorage.setItem(
                        storageKey,
                        JSON.stringify(store.getState())
                    );
                } catch (error: unknown) {
                    console.error("Unable to save application state:", error);
                }
                return result;
            };
        };
    };
}

export function createStore<State, Action>(
    initialState: State,
    reducer: Reducer<State, Action>,
    middlewares: Middleware<State, Action>[] = []
): Store<State, Action> {
    let state = initialState;
    const listeners: Listener[] = [];

    function getState(): State {
        return state;
    }

    function baseDispatch(action: Action): Action {
        const nextState = reducer(state, action);
        if (nextState !== state) {
            state = nextState;
            listeners.forEach((listener) => {
                listener();
            });
        }
        return action;
    }

    const store: Store<State, Action> = {
        getState,
        dispatch: baseDispatch,
        subscribe(listener: Listener): () => void {
            listeners.push(listener);
            return function unsubscribe(): void {
                const index = listeners.indexOf(listener);
                if (index !== -1) {
                    listeners.splice(index, 1);
                }
            };
        }
    };

    const dispatchWithMiddleware = middlewares
        .slice()
        .reverse()
        .reduce<Dispatch<Action>>(
            (next, middleware) => middleware(store)(next),
            baseDispatch
        );

    store.dispatch = dispatchWithMiddleware;
    return store;
}

interface SavedStateShape {
    route: unknown;
    movies: unknown[];
    settings: Record<string, unknown>;
    loading: boolean;
    error: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function loadSavedState<State extends SavedStateShape>(
    initialState: State
): State {
    try {
        const savedState = localStorage.getItem("movie-library-state");
        if (!savedState) {
            return initialState;
        }
        const parsedState: unknown = JSON.parse(savedState);
        if (!isRecord(parsedState)) {
            return initialState;
        }
        const savedSettings = isRecord(parsedState.settings)? parsedState.settings: {};
        return {
            ...initialState,
            ...parsedState,
            route: initialState.route,
            movies: Array.isArray(parsedState.movies)? parsedState.movies as State["movies"]: initialState.movies,
            settings: {
                ...initialState.settings,
                ...savedSettings
            },
            loading: false,
            error: null
        } as State;
    } catch (error: unknown) {
        console.error("Unable to load saved state:", error);
        return initialState;
    }
}
