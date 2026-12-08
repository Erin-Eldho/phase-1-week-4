import type { AppState, AppAction } from "../main.js";
import type { Dispatch } from "@utils/store.js";
export declare function renderListPage(state: AppState, _params: Record<string, string>, navigate: (path: string) => void, dispatch: Dispatch<AppAction>): HTMLElement;
