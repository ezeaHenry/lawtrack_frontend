import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Users, BookOpen, Building, LogOut, LayoutDashboard, GraduationCap, FileBarChart, Menu, X } from 'lucide-react';
import { StudentManagement, LecturerManagement, CourseManagement, DepartmentManagement, ReportsAndAnalytics } from '../components/admin/AdminManagement';
import ProfileButton from '../components/common/ProfileButton';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const res = await adminService.getDashboardStats();
      setStats(res.data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navigation = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'lecturers', label: 'Lecturers', icon: GraduationCap },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'departments', label: 'Departments', icon: Building },
    { id: 'reports', label: 'Reports', icon: FileBarChart },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary-700">LAWTRACK</h1>
            <p className="text-sm text-gray-600">Administrator Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Administrator</span>
            <ProfileButton />
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="w-4 h-4 inline mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        {sidebarOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-black/55 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}
        <aside className={`fixed inset-y-0 left-0 z-40 w-72 transform border-r border-neutral-800 bg-neutral-950 px-4 py-6 text-white shadow-2xl transition-transform lg:sticky lg:top-[73px] lg:h-[calc(100vh-73px)] lg:translate-x-0 lg:shadow-none ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="mb-7 flex items-center justify-between lg:hidden">
            <span className="font-semibold text-white">Admin navigation</span>
            <button aria-label="Close navigation" className="rounded-lg p-2 text-neutral-300 hover:bg-white/10" onClick={() => setSidebarOpen(false)}><X className="h-5 w-5" /></button>
          </div>
          <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">LAWTRACK</p>
            <p className="mt-2 text-sm font-semibold text-white">Administrator workspace</p>
            <p className="mt-1 text-xs text-neutral-400">Attendance management</p>
          </div>
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">Workspace</p>
          <nav aria-label="Admin dashboard sections" className="space-y-1">
            {navigation.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setActiveTab(id); setSidebarOpen(false); }}
                aria-current={activeTab === id ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${activeTab === id ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-300 hover:bg-white/10 hover:text-white'}`}
              >
                <Icon className={`h-5 w-5 ${activeTab === id ? 'text-neutral-950' : 'text-neutral-400'}`} />
                {label}
              </button>
            ))}
          </nav>
          <div className="absolute inset-x-4 bottom-6 rounded-xl border border-white/10 px-4 py-3 text-xs text-neutral-400">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-white" /> Secure academic workspace
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <button type="button" className="mb-5 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-4 w-4" /> Dashboard sections
          </button>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Overview</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <Card>
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-3 rounded-full">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.totalStudents || 0}</p>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-3 rounded-full">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Active Students</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.activeStudents || 0}</p>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-4">
                  <div className="bg-purple-100 p-3 rounded-full">
                    <BookOpen className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Courses</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.totalCourses || 0}</p>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-4">
                  <div className="bg-orange-100 p-3 rounded-full">
                    <Building className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Departments</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.totalDepartments || 0}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Students by Level */}
            <Card>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Students by Academic Level</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {stats?.studentsByLevel?.map((level) => (
                  <div key={level._id} className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-primary-600">{level.count || 0}</p>
                    <p className="text-sm text-gray-600">{level.name}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <StudentManagement />
        )}

        {/* Lecturers Tab */}
        {activeTab === 'lecturers' && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Lecturer Management</h2>
            
            <Card>
              <LecturerManagement />
            </Card>
          </div>
        )}

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Course Management</h2>
              <Button>
                <BookOpen className="w-4 h-4 inline mr-2" />
                Add Course
              </Button>
            </div>
            
            <Card>
              <CourseManagement />
            </Card>
          </div>
        )}

        {/* Departments Tab */}
        {activeTab === 'departments' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Department Management</h2>
              <Button>
                <Building className="w-4 h-4 inline mr-2" />
                Add Department
              </Button>
            </div>
            
            <Card>
              <DepartmentManagement />
            </Card>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Reports & Analytics</h2>
            
            <Card>
              <ReportsAndAnalytics />
            </Card>
          </div>
        )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
