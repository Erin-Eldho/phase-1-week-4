/**
 * Defines a registered application route and its associated component.
 * The generic parameter allows the router to support different
 * component types without depending on a specific page implementation.
 *
 * @template TComponent - The type of the component associated with the route.
 */
interface Route<TComponent> {
    path: string;
    component: TComponent;
}

/**
 * Defines the SET_ROUTE action dispatched when the active route changes.
 * The generic component type ensures that the route payload contains
 * a component compatible with the router configuration.
 *
 * @template TComponent - The type of the route component.
 */
interface RouteAction<TComponent> {
    type: "SET_ROUTE";
    payload: {
        path: string;
        params: Record<string, string>;
        component: TComponent | null;
    };
}


/**
 * Defines the store interface required by the router.
 * It uses a generic component type so the router can dispatch route
 * actions without depending on the complete application store.
 *
 * @template TComponent - The type of the component managed by the router.
 */
interface RouterStore<TComponent> {
    dispatch(action: RouteAction<TComponent>): unknown;
}


/**
 * Creates a client-side router for registering routes, navigating
 * between pages, matching URL paths, and handling browser history.
 * Generics allow the router to work with different component types.
 *
 * @template TComponent - The type of the components registered with the router.
 * @param store - The store used to dispatch route changes.
 * @returns Router methods for registering routes, navigating,
 * and initializing the router.
 */
export function createRouter<TComponent>(
    store: RouterStore<TComponent>
) {
    const routes: Route<TComponent>[] = [];
    const basePath = "/phase-1-week-4";
    function getBasePath(): string {
        const pathname = window.location.pathname;
        if (pathname === basePath || pathname.startsWith(`${basePath}/`)) {
            return basePath;
        }
        return "";
    }

    function getAppPath(pathname: string = window.location.pathname): string {
        const base = getBasePath();
        if (base && pathname.startsWith(base)) {
            return pathname.slice(base.length) || "/";
        }
        return pathname;
    }

    function register(path: string, component: TComponent): void {
        routes.push({ path, component });
    }

    function matchRoute(pathname: string): (Route<TComponent> & {
        params: Record<string, string>;
    }) | null {
        const currentSegments = pathname.split("/").filter(Boolean);

        for (const route of routes) {
            const routeSegments = route.path.split("/").filter(Boolean);

            if (currentSegments.length !== routeSegments.length) {
                continue;
            }
            const params: Record<string, string> = {};
            let isMatch = true;

            for (let i = 0; i < routeSegments.length; i++) {
                const routeSegment = routeSegments[i];
                const currentSegment = currentSegments[i];
                if (routeSegment.startsWith(":")) {
                    const paramName = routeSegment.slice(1);
                    params[paramName] = decodeURIComponent(currentSegment);
                } else if (routeSegment !== currentSegment) {
                    isMatch = false;
                    break;
                }
            }

            if (isMatch) {
                return {
                    path: route.path,
                    component: route.component,
                    params
                };
            }
        }
        return null;
    }

    function renderRoute(pathname: string): void {
        const matchedRoute = matchRoute(pathname);

        if (!matchedRoute) {
            store.dispatch({
                type: "SET_ROUTE",
                payload: {
                    path: pathname,
                    params: {},
                    component: null
                }
            });
            return;
        }

        store.dispatch({
            type: "SET_ROUTE",
            payload: {
                path: pathname,
                params: matchedRoute.params,
                component: matchedRoute.component
            }
        });
    }

    function navigate(path: string): void {
        const base = getBasePath();
        let appPath = path;

        if (base && appPath.startsWith(`${base}/`)) {
            appPath = appPath.slice(base.length);
        }

        if (!appPath.startsWith("/")) {
            appPath = `/${appPath}`;
        }

        window.history.pushState({}, "", `${base}${appPath}`);
        renderRoute(getAppPath());
    }

    function handlePopState(): void {
        renderRoute(getAppPath());
    }

    function initRouter(): void {
        window.addEventListener("popstate", handlePopState);
        const currentPath = getAppPath();

        if (currentPath === "/") {
            navigate("/home");
        } else {
            renderRoute(currentPath);
        }
    }

    return {
        register,
        navigate,
        initRouter
    };
}
