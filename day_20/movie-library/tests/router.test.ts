/** @jest-environment jsdom */

import { jest } from "@jest/globals";
import { createRouter } from "@utils/router.js";
import { createStore } from "@utils/store.js";

type TestPage = (
    state: TestState,
    params: Record<string, string>,
    navigate: (path: string) => void
) => HTMLElement;

interface TestState {
    route: {
        path: string;
        params: Record<string, string>;
        component: TestPage | null;
    };
}

type TestAction = {
    type: "SET_ROUTE";
    payload: TestState["route"];
};

describe("Router", () => {
    let store: ReturnType<typeof createStore<TestState, TestAction>>;
    let router: ReturnType<typeof createRouter<TestPage>>;
    let container: HTMLDivElement;

    const initialState: TestState = {
        route: {
            path: "",
            params: {},
            component: null
        }
    };

    function reducer(state: TestState, action: TestAction): TestState {
        if (action.type === "SET_ROUTE") {
            return {
                ...state,
                route: action.payload
            };
        }
        return state;
    }

    beforeEach(() => {
        window.history.replaceState({}, "", "/");
        container = document.createElement("div");
        document.body.appendChild(container);
        store = createStore(initialState, reducer);
        router = createRouter<TestPage>(store);
        store.subscribe(() => {
            const state = store.getState();
            const route = state.route;
            container.replaceChildren();

            if (route.component) {
                container.appendChild(route.component(state, route.params, router.navigate));
            } else {
                container.textContent = "Page Not Found";
            }
        });
    });

    afterEach(() => {
        container.remove();
    });

    test("navigates to a registered route and changes the URL", () => {
        const homePage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Home Page";
            return element;
        };

        router.register("/home", homePage);
        router.navigate("/home");
        expect(window.location.pathname).toBe("/home");
        expect(container.textContent).toBe("Home Page");
    });

    test("renders the correct registered component", () => {
        const listPage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Movies Page";
            return element;
        };

        router.register("/list", listPage);
        router.navigate("/list");
        expect(container.querySelector("h1")?.textContent).toBe("Movies Page");
    });

    test("extracts dynamic route parameters", () => {
        const detailPage = jest.fn<TestPage>((state, params) => {
            const element = document.createElement("h1");
            element.textContent = `Movie ${params.id}`;
            return element;
        });

        router.register("/detail/:id", detailPage);
        router.navigate("/detail/5");
        expect(window.location.pathname).toBe("/detail/5");
        expect(detailPage).toHaveBeenCalledWith(
            expect.any(Object),
            { id: "5" },
            router.navigate
        );
        expect(container.textContent).toBe("Movie 5");
    });

    test("handles an unknown route", () => {
        router.register("/home", () => document.createElement("div"));
        router.navigate("/unknown");
        expect(store.getState().route.component).toBe(null);
        expect(container.textContent).toBe("Page Not Found");
    });

    test("navigates to home when the initial URL is root", () => {
        const homePage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Home Page";
            return element;
        };

        router.register("/home", homePage);
        router.initRouter();
        expect(window.location.pathname).toBe("/home");
        expect(container.textContent).toBe("Home Page");
    });

    test("renders the current route when the router is initialized", () => {
        window.history.replaceState({}, "", "/list");
        const listPage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Movies Page";
            return element;
        };

        router.register("/list", listPage);
        router.initRouter();
        expect(container.textContent).toBe("Movies Page");
    });

    test("handles browser back and forward navigation", () => {
        const homePage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Home Page";
            return element;
        };

        const listPage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Movies Page";
            return element;
        };

        router.register("/home", homePage);
        router.register("/list", listPage);
        router.initRouter();
        router.navigate("/list");

        window.history.replaceState({}, "", "/home");
        window.dispatchEvent(new PopStateEvent("popstate"));
        expect(store.getState().route.path).toBe("/home");
        expect(container.textContent).toBe("Home Page");
    });

    test("supports navigation under the GitHub Pages base path", () => {
        window.history.replaceState({}, "", "/phase-1-week-4/");
        const homePage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Home Page";
            return element;
        };

        router.register("/home", homePage);
        router.initRouter();
        expect(window.location.pathname).toBe("/phase-1-week-4/home");
        expect(store.getState().route.path).toBe("/home");
        expect(container.textContent).toBe("Home Page");
    });

    test("handles navigation when the base path has no trailing slash", () => {
        window.history.replaceState({}, "", "/phase-1-week-4");
        const homePage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Home Page";
            return element;
        };

        router.register("/home", homePage);
        router.initRouter();
        expect(window.location.pathname).toBe("/phase-1-week-4/home");
        expect(container.textContent).toBe("Home Page");
    });

    test("handles navigation using a path that already includes the base path", () => {
        window.history.replaceState({}, "", "/phase-1-week-4/");
        const listPage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Movies Page";
            return element;
        };

        router.register("/list", listPage);
        router.navigate("/phase-1-week-4/list");
        expect(window.location.pathname).toBe("/phase-1-week-4/list");
        expect(store.getState().route.path).toBe("/list");
        expect(container.textContent).toBe("Movies Page");
    });

    test("handles routes with a different number of path segments", () => {
        router.register("/detail/:id", () => document.createElement("div"));
        router.navigate("/detail");
        expect(store.getState().route.component).toBe(null);
        expect(container.textContent).toBe("Page Not Found");
    });

    test("adds a leading slash when navigating with a relative path", () => {
        const homePage: TestPage = () => {
            const element = document.createElement("h1");
            element.textContent = "Home Page";
            return element;
        };

        router.register("/home", homePage);
        router.navigate("home");
        expect(window.location.pathname).toBe("/home");
        expect(container.textContent).toBe("Home Page");
    });
});
