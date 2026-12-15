import type { RouteObject } from "react-router-dom";
import { Layout } from "../components/Layout";

/**
 * Rute DITEMUKAN OTOMATIS: setiap `src/features/<nama>/routes.tsx` meng-export default `RouteObject[]`.
 * Menambah halaman = menambah berkas di folder fitur sendiri, tanpa mengedit berkas bersama.
 */
const modules = import.meta.glob<{ default: RouteObject[] }>("../features/*/routes.tsx", {
  eager: true,
});

const children = Object.entries(modules)
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([, m]) => m.default);

export const routes: RouteObject[] = [{ element: <Layout />, children }];
