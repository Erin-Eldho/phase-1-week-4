import type { AppState, AppAction } from "../main.js";
import type { Dispatch } from "@utils/store.js";

export function renderSettingsPage(
    state: AppState,
    _params: Record<string, string>,
    _navigate: (path: string) => void,
    dispatch: Dispatch<AppAction>
): HTMLElement {
    const page = document.createElement("section");
    page.className = "page settings-page";

    const heading = document.createElement("h1");
    heading.textContent = "Settings";

    const description = document.createElement("p");
    description.textContent = "Manage your movie library preferences.";

    const themeLabel = document.createElement("label");
    themeLabel.textContent = "Dark Mode";

    const themeToggle = document.createElement("input");
    themeToggle.type = "checkbox";
    themeToggle.checked = state.settings.darkMode;

    themeToggle.addEventListener("change", () => {
        dispatch({
            type: "UPDATE_SETTINGS",
            payload: {
                darkMode: themeToggle.checked
            }
        });
    });

    page.append(heading, description, themeLabel, themeToggle);
    return page;
}
