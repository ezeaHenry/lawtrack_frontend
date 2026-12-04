import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  Users, BookOpen, Building, LogOut, 
  Upload
} from 'lucide-react';
import { StudentManagement, LecturerManagement, CourseManagement, DepartmentManagement, ReportsAndAnalytics } from '../components/admin/AdminManagement';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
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
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary-700">LAWTRACK</h1>
            <p className="text-sm text-gray-600">Administrator Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Administrator</span>
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="w-4 h-4 inline mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {['overview', 'students', 'lecturers', 'courses', 'departments', 'reports'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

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
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Student Management</h2>
              <Button>
                <Upload className="w-4 h-4 inline mr-2" />
                Import CSV
              </Button>
            </div>
            
            <Card>
              <StudentManagement />
            </Card>
          </div>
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
      </div>
    </div>
  );
};

export default AdminDashboard;
