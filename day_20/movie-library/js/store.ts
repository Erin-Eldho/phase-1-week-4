/**
 * Defines a function that receives the current state and an action, then returns the updated state.
 * Generics allow the reducer to work with different state and action types while maintaining type safety.
 *
 * @template State - The type of application state.
 * @template Action - The type of action handled by the reducer.
 */
export type Reducer<State, Action> = (
    state: State,
    action: Action
) => State;


/**
 * Defines a function that dispatches an action to update application state.
 * The generic parameter ensures that only actions of the specified type can be dispatched.
 *
 * @template Action - The type of action accepted by dispatch.
 */
export type Dispatch<Action> = (action: Action) => Action;
export type Listener = () => void;


/**
 * Defines the structure of the application store.
 * It provides methods to retrieve the current state, dispatch actions, and subscribe to state changes.
 * Generics allow the store to support different state and action types.
 *
 * @template State - The type of application state.
 * @template Action - The type of actions supported by the store.
 */
export interface Store<State, Action> {
    getState(): State;
    dispatch: Dispatch<Action>;
    subscribe(listener: Listener): () => void;
}


/**
 * Defines middleware that intercepts dispatched actions before they reach the reducer.
 * Generics ensure that middleware works with the same state and action types as the store.
 *
 * @template State - The type of application state.
 * @template Action - The type of dispatched actions.
 */
export type Middleware<State, Action> = (
    store: Store<State, Action>
) => (next: Dispatch<Action>) => Dispatch<Action>;


/**
 * Creates middleware that saves the current application state to browser localStorage after an action is dispatched.
 * A generic function allows the middleware to work with different store state and action types.
 *
 * @param storageKey - The localStorage key used to save application state.
 * @returns Middleware that persists the store state.
 */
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

/**
 * Creates a centralized application store.
 * The store maintains the application state, processes actions through a reducer,
 * notifies subscribers when the state changes, and applies the supplied middleware.
 * Generics make the store reusable with different state and action types.
 *
 * @template State - The type of application state.
 * @template Action - The type of actions processed by the reducer.
 * @param initialState - The initial application state.
 * @param reducer - Function that calculates the updated state.
 * @param middlewares - Optional middleware functions applied to dispatch.
 * @returns A configured application store.
 */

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


/**
 * Defines the minimum structure required for saved application state.
 * This interface allows loadSavedState to accept application states
 * containing route, movies, settings, loading, and error properties.
 */
interface SavedStateShape {
    route: unknown;
    movies: unknown[];
    settings: Record<string, unknown>;
    loading: boolean;
    error: unknown;
}


/**
 * Checks whether a value is a non-null object and not an array.
 * The type predicate narrows the unknown value to Record<string, unknown> when the check succeeds.
 * This is used to safely validate data retrieved from localStorage.
 *
 * @param value - The value to check.
 * @returns True if the value is a non-array object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}


/**
 * Loads previously saved application state from localStorage.
 * The generic constraint ensures that the supplied initial state contains the required SavedStateShape properties.
 * Saved data is validated before being merged with the initial state.
 * The function returns the initial state if saved data is unavailable or invalid.
 *
 * @template State - An application state extending SavedStateShape.
 * @param initialState - The default application state.
 * @returns The restored application state with its original type.
 */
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
