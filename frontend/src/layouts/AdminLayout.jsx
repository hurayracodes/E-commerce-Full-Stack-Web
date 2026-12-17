import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";

function AdminLayout() {
  return (
    <div className="min-h-screen bg-white">
      <AdminSidebar />
      <div className="ml-[72px] h-screen overflow-y-auto lg:ml-[250px]">
        <Outlet />
      </div>
    </div>
  );
}

export default AdminLayout;
