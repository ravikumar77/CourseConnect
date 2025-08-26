import { useAuth } from "@/hooks/use-auth";
import NavigationHeader from "@/components/navigation-header";
import StudentDashboard from "@/components/student-dashboard";
import InstructorDashboard from "@/components/instructor-dashboard";
import AdminDashboard from "@/components/admin-dashboard";

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const renderDashboard = () => {
    switch (user.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'instructor':
        return <InstructorDashboard />;
      default:
        return <StudentDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      {renderDashboard()}
    </div>
  );
}
