import AppLayout from "./layouts/AppLayout";
import TeachersPage from "./pages/TeachersPage";
import TeacherPositionsPage from "./pages/TeacherPositionsPage";
import { Routes, Route } from "react-router-dom";

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<TeachersPage />} />
        <Route path="/teacher-positions" element={<TeacherPositionsPage />} />
      </Routes>
    </AppLayout>
  );
}
