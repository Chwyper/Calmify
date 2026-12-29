import type { RouteObject } from "react-router-dom";
import { SupportPage } from "./SupportPages";

const routes: RouteObject[] = [
  { path: "/panduan", element: <SupportPage page="guide" /> },
  { path: "/rekomendasi", element: <SupportPage page="recommendations" /> },
  { path: "/kontak", element: <SupportPage page="contacts" /> },
  { path: "/privasi", element: <SupportPage page="privacy" /> },
  { path: "/laporan", element: <SupportPage page="report" /> },
  { path: "/diagnosis", element: <SupportPage page="diagnosis" /> },
  { path: "/selesai", element: <SupportPage page="complete" /> },
];

export default routes;
