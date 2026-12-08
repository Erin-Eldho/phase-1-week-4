import type { Movie } from "../movieData.js";
interface HomePageState {
    movies: Movie[];
}
export declare function renderHomePage(state: HomePageState, _params: Record<string, string>, navigate: (path: string) => void): HTMLElement;
export {};
