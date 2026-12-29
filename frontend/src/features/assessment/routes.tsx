import type { RouteObject } from "react-router-dom";
import { AssessmentPage } from "./AssessmentPage";
import { AssessmentFlow } from "./AssessmentFlow";
import {
  CategoriesPage,
  CategoryDetailPage,
  QuestionnairePage,
} from "./AssessmentPages";
import { DiagnosisDetailPage, ResultPage } from "./AssessmentResults";

const routes: RouteObject[] = [
  {
    path: "/asesmen",
    element: <AssessmentFlow />,
    children: [
      { index: true, element: <AssessmentPage /> },
      { path: "kategori", element: <CategoriesPage /> },
      { path: "kategori/:categoryId", element: <CategoryDetailPage /> },
      { path: "kuesioner/:categoryId", element: <QuestionnairePage /> },
      { path: "hasil/:categoryId", element: <ResultPage /> },
      { path: "diagnosa/:kode", element: <DiagnosisDetailPage /> },
    ],
  },
];

export default routes;
