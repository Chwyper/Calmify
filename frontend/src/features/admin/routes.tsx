import type { RouteObject } from "react-router-dom";
import { AdminPage } from "./AdminPage";

const routes: RouteObject[] = [{ path: "/admin", element: <AdminPage /> }];
export default routes;
