/** @jest-environment jsdom */

import { jest } from "@jest/globals";
import {
    createStore,
    storageMiddleware,
    loadSavedState
} from "../js/store.js";
import type { Store, Reducer } from "../js/store.js";

interface CounterState {
    count: number;
}

type CounterAction =
    | { type: "INCREMENT" }
    | { type: "DECREMENT" }
    | { type: "UNKNOWN" }
    | { type: "UPDATE"; payload?: number };

interface SavedState {
    route: {
        path: string;
        params: Record<string, string>;
        component: null;
    };
    movies: { id: string; title: string }[];
    settings: {
        darkMode: boolean;
    };
    loading: boolean;
    error: string | null;
}

describe("State Manager", () => {
    let store: Store<CounterState, CounterAction>;
    const initialState: CounterState = {
        count: 0
    };

    const reducer: Reducer<CounterState, CounterAction> = (
        state,
        action
    ) => {
        switch (action.type) {
            case "INCREMENT":
                return {
                    ...state,
                    count: state.count + 1
                };
            case "DECREMENT":
                return {
                    ...state,
                    count: state.count - 1
                };
            default:
                return state;
        }
    };

    beforeEach(() => {
        store = createStore(initialState, reducer);
    });

    test("returns the initial state", () => {
        expect(store.getState()).toEqual({ count: 0 });
    });

    test("updates state after dispatching an action", () => {
        store.dispatch({ type: "INCREMENT" });
        expect(store.getState().count).toBe(1);
    });

    test("notifies subscribers after state changes", () => {
        const subscriber = jest.fn<() => void>();
        store.subscribe(subscriber);
        store.dispatch({ type: "INCREMENT" });
        expect(subscriber).toHaveBeenCalledTimes(1);
    });

    test("does not notify subscribers when state does not change", () => {
        const subscriber = jest.fn<() => void>();
        store.subscribe(subscriber);
        store.dispatch({ type: "UNKNOWN" });
        expect(subscriber).not.toHaveBeenCalled();
    });

    test("allows a subscriber to unsubscribe", () => {
        const subscriber = jest.fn<() => void>();
        const unsubscribe = store.subscribe(subscriber);
        unsubscribe();
        store.dispatch({ type: "INCREMENT" });
        expect(subscriber).not.toHaveBeenCalled();
    });

    test("does not fail when an already unsubscribed listener is removed again", () => {
        const subscriber = jest.fn<() => void>();
        const unsubscribe = store.subscribe(subscriber);
        unsubscribe();
        unsubscribe();
        store.dispatch({ type: "INCREMENT" });
        expect(subscriber).not.toHaveBeenCalled();
    });
});

describe("Storage Middleware", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test("saves updated state to localStorage", () => {
        const reducer: Reducer<CounterState, CounterAction> = (
            state,
            action
        ) => {
            if (action.type === "UPDATE") {
                return {
                    ...state,
                    count: action.payload ?? 0
                };
            }
            return state;
        };

        const store = createStore(
            { count: 0 },
            reducer,
            [storageMiddleware()]
        );

        store.dispatch({
            type: "UPDATE",
            payload: 5
        });

        expect(JSON.parse(localStorage.getItem("movie-library-state") ?? "null")).toEqual({count: 5});
    });

    test("uses a custom storage key", () => {
        const reducer: Reducer<CounterState, CounterAction> = (state) => ({
            ...state,
            count: 1
        });

        const store = createStore(
            { count: 0 },
            reducer,
            [storageMiddleware("custom-key")]
        );
        store.dispatch({ type: "UPDATE" });
        expect(JSON.parse(localStorage.getItem("custom-key") ?? "null")).toEqual({ count: 1 });
    });

    test("handles localStorage write errors", () => {
        const error = new Error("Storage unavailable");
        const storageSpy = jest
            .spyOn(Storage.prototype, "setItem")
            .mockImplementation(() => {
                throw error;
            });

        const consoleSpy = jest
            .spyOn(console, "error")
            .mockImplementation(() => {});

        const reducer: Reducer<CounterState, CounterAction> = (state) => ({
            ...state,
            count: 1
        });

        const store = createStore(
            { count: 0 },
            reducer,
            [storageMiddleware()]
        );

        expect(() => {
            store.dispatch({ type: "UPDATE" });
        }).not.toThrow();

        expect(consoleSpy).toHaveBeenCalled();
        storageSpy.mockRestore();
        consoleSpy.mockRestore();
    });
});

describe("Load Saved State", () => {
    const initialState: SavedState = {
        route: {
            path: "",
            params: {},
            component: null
        },
        movies: [],
        settings: {
            darkMode: false
        },
        loading: false,
        error: null
    };

    beforeEach(() => {
        localStorage.clear();
    });

    test("returns initial state when no saved data exists", () => {
        expect(loadSavedState(initialState)).toEqual(initialState);
    });

    test("loads saved movies and settings", () => {
        localStorage.setItem(
            "movie-library-state",
            JSON.stringify({
                movies: [{ id: "1", title: "Inception" }],
                settings: {
                    darkMode: true
                }
            })
        );

        const result = loadSavedState(initialState);
        expect(result.movies).toEqual([
            { id: "1", title: "Inception" }
        ]);
        expect(result.settings.darkMode).toBe(true);
        expect(result.loading).toBe(false);
        expect(result.error).toBe(null);
    });

    test("uses initial movies when saved movies are not an array", () => {
        localStorage.setItem(
            "movie-library-state",
            JSON.stringify({
                movies: "invalid"
            })
        );
        const result = loadSavedState(initialState);
        expect(result.movies).toEqual(initialState.movies);
    });

    test("preserves the initial route instead of restoring an old route", () => {
        localStorage.setItem(
            "movie-library-state",
            JSON.stringify({
                route: {
                    path: "/detail/5",
                    params: { id: "5" },
                    component: "old-component"
                }
            })
        );

        const result = loadSavedState(initialState);
        expect(result.route).toEqual(initialState.route);
    });

    test("handles invalid JSON and returns initial state", () => {
        localStorage.setItem("movie-library-state", "{invalid json");
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        expect(loadSavedState(initialState)).toEqual(initialState);
        consoleSpy.mockRestore();
    });

    test("returns initial state when saved data is not an object", () => {
        localStorage.setItem("movie-library-state", "null");
        expect(loadSavedState(initialState)).toEqual(initialState);
    });
});
