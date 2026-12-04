import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { attendanceService } from '../services/attendanceService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { QrCode, Calendar, TrendingUp, LogOut, User } from 'lucide-react';

const StudentDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanMessage, setScanMessage] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [profileRes, statsRes, attendanceRes] = await Promise.all([
        studentService.getProfile(),
        studentService.getAttendanceStats(),
        studentService.getAttendanceHistory({ limit: 5 }),
      ]);
      setProfile(profileRes.data.student);
      setStats(statsRes.data);
      setRecentAttendance(attendanceRes.data.records);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleScan = async (data) => {
    if (!data) return;

    let locationLat;
    let locationLng;
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation?.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 });
      });
      locationLat = position.coords.latitude;
      locationLng = position.coords.longitude;
    } catch {
      // GPS is optional; lecturer-controlled verification remains available.
    }

    try {
      await attendanceService.getSessionByToken(data);
      await attendanceService.recordAttendance({ sessionToken: data, locationLat, locationLng });
      setScanMessage('Attendance successfully recorded.');
      loadDashboardData();
    } catch (error) {
      const message = error.response?.data?.message;
      setScanMessage(message || 'Unable to record attendance.');
    }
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
            <p className="text-sm text-gray-600">Student Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {profile?.firstName} {profile?.lastName}
            </span>
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="w-4 h-4 inline mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Student Info Card */}
        <Card className="mb-6">
          <div className="flex items-start gap-4">
            <div className="bg-primary-100 p-3 rounded-full">
              <User className="w-8 h-8 text-primary-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">
                {profile?.firstName} {profile?.middleName} {profile?.lastName}
              </h2>
              <p className="text-gray-600">Matric No: {profile?.matricNumber}</p>
              <p className="text-gray-600">
                {profile?.departmentId?.name} - {profile?.academicLevelId?.name}
              </p>
              <p className="text-sm text-gray-500">
                Session: {profile?.currentSessionId?.name} | {profile?.currentSemester} Semester
              </p>
            </div>
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-full">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Overall Attendance</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.overall?.percentage || 0}%
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Classes Attended</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.overall?.present || 0} / {stats?.overall?.totalSessions || 0}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-red-100 p-3 rounded-full">
                <QrCode className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Missed Classes</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.overall?.absent || 0}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* QR Scanner Section */}
        <Card className="mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Scan Attendance QR Code</h3>
          
          <Button
            onClick={() => {
              const token = window.prompt('Enter the attendance session token');
              if (token) handleScan(token.trim());
            }}
            className="w-full md:w-auto"
          >
            <QrCode className="w-4 h-4 inline mr-2" />
            Start QR Scanner
          </Button>

          {scanMessage && (
            <p className="mt-4 text-center text-sm text-gray-700">
              {scanMessage}
            </p>
          )}

          {/* Recent Attendance */}
          <Card>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Attendance</h3>
            
            {recentAttendance.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No attendance records yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Course</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Time</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAttendance.map((record) => (
                      <tr key={record._id} className="border-b border-gray-100">
                        <td className="py-3 px-4 text-sm">
                          {record.courseId?.code} - {record.courseId?.title}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {new Date(record.scannedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {new Date(record.scannedAt).toLocaleTimeString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            record.status === 'PRESENT' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </Card>
      </main>
    </div>
  );
};

export default StudentDashboard;
