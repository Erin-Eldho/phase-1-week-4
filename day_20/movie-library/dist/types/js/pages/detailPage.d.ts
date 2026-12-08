import type { AppState, AppAction } from "../main.js";
import type { Dispatch } from "@utils/store.js";
export declare function renderDetailPage(state: AppState, params: Record<string, string>, navigate: (path: string) => void, dispatch: Dispatch<AppAction>): HTMLElement;
