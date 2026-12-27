// The registry and its props, for the layouts of the app's route groups.
export { StyleRegistry } from "@gild-ui/react/next";
export type Registry = typeof import("@gild-ui/react/next").StyleRegistry;

export const loadRegistry = () => import("@gild-ui/react/next");
