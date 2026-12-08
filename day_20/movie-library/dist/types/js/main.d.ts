import type { Movie } from "./movieData.js";
import type { Dispatch } from "@utils/store.js";
interface RouteState {
    path: string;
    params: Record<string, string>;
    component: PageComponent | null;
}
export interface AppState {
    route: RouteState;
    movies: Movie[];
    settings: {
        darkMode: boolean;
    };
    loading: boolean;
    error: string | null;
}
type PageComponent = (state: AppState, params: Record<string, string>, navigate: (path: string) => void, dispatch: Dispatch<AppAction>) => HTMLElement;
export type AppAction = {
    type: "SET_ROUTE";
    payload: RouteState;
} | {
    type: "ADD_MOVIE";
    payload: Movie;
} | {
    type: "UPDATE_MOVIE";
    payload: Movie;
} | {
    type: "DELETE_MOVIE";
    payload: string;
} | {
    type: "UPDATE_SETTINGS";
    payload: Partial<AppState["settings"]>;
} | {
    type: "SET_LOADING";
    payload: boolean;
} | {
    type: "SET_ERROR";
    payload: string | null;
};
export {};
