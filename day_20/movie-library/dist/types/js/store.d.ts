export type Reducer<State, Action> = (state: State, action: Action) => State;
export type Dispatch<Action> = (action: Action) => Action;
export type Listener = () => void;
export interface Store<State, Action> {
    getState(): State;
    dispatch: Dispatch<Action>;
    subscribe(listener: Listener): () => void;
}
export type Middleware<State, Action> = (store: Store<State, Action>) => (next: Dispatch<Action>) => Dispatch<Action>;
export declare function storageMiddleware(storageKey?: string): <State, Action>(store: Store<State, Action>) => (next: Dispatch<Action>) => Dispatch<Action>;
export declare function createStore<State, Action>(initialState: State, reducer: Reducer<State, Action>, middlewares?: Middleware<State, Action>[]): Store<State, Action>;
interface SavedStateShape {
    route: unknown;
    movies: unknown[];
    settings: Record<string, unknown>;
    loading: boolean;
    error: unknown;
}
export declare function loadSavedState<State extends SavedStateShape>(initialState: State): State;
export {};
