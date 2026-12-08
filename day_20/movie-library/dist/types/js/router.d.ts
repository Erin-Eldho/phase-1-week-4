interface RouteAction<TComponent> {
    type: "SET_ROUTE";
    payload: {
        path: string;
        params: Record<string, string>;
        component: TComponent | null;
    };
}
interface RouterStore<TComponent> {
    dispatch(action: RouteAction<TComponent>): unknown;
}
export declare function createRouter<TComponent>(store: RouterStore<TComponent>): {
    register: (path: string, component: TComponent) => void;
    navigate: (path: string) => void;
    initRouter: () => void;
};
export {};
