import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { attendanceService } from '../services/attendanceService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { QrCode, Calendar, TrendingUp, LogOut, User, LayoutDashboard, BookOpen, History } from 'lucide-react';
import ProfileButton from '../components/common/ProfileButton';
import DashboardSidebar from '../components/common/DashboardSidebar';

const StudentDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [courseNotice, setCourseNotice] = useState('');
  const [courseActionId, setCourseActionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanMessage, setScanMessage] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [submittingAttendance, setSubmittingAttendance] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [profileRes, statsRes, attendanceRes, coursesRes, enrolledRes] = await Promise.all([
        studentService.getProfile(),
        studentService.getAttendanceStats(),
        studentService.getAttendanceHistory({ limit: 5 }),
        studentService.getAvailableCourses(),
        studentService.getCourses(),
      ]);
      setProfile(profileRes.data.student);
      setStats(statsRes.data);
      setRecentAttendance(attendanceRes.data.records);
      setAvailableCourses(coursesRes.data.courses || []);
      setEnrolledCourses(enrolledRes.data.courses || []);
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

  const handleCourseRegistration = async (courseId) => {
    setCourseNotice('');
    setCourseActionId(courseId);
    try {
      const response = await studentService.registerCourse(courseId);
      setCourseNotice(response.message || 'Course registration successful.');
      await loadDashboardData();
    } catch (error) {
      setCourseNotice(error.response?.data?.message || 'Could not register for this course.');
    } finally {
      setCourseActionId(null);
    }
  };

  const handleCourseUnregister = async (course) => {
    if (!window.confirm(`Unregister from ${course.code} - ${course.title}?`)) return;

    setCourseNotice('');
    setCourseActionId(course._id);
    try {
      const response = await studentService.unregisterCourse(course._id);
      setCourseNotice(response.message || 'Course unregistered successfully.');
      await loadDashboardData();
    } catch (error) {
      setCourseNotice(error.response?.data?.message || 'Could not unregister from this course.');
    } finally {
      setCourseActionId(null);
    }
  };

  const handleScan = async (data) => {
    if (!data) return;
    setSubmittingAttendance(true);
    setScanMessage('Checking token and recording attendance...');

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
    } finally {
      setSubmittingAttendance(false);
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
            <ProfileButton onUpdated={setProfile} />
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="w-4 h-4 inline mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
      <DashboardSidebar role="student" navigation={[
        { id: 'student-overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'student-courses', label: 'My courses', icon: BookOpen },
        { id: 'student-token', label: 'Submit attendance', icon: QrCode },
        { id: 'student-history', label: 'Attendance history', icon: History },
      ]} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Student Info Card */}
        <Card id="student-overview" className="mb-6 scroll-mt-6">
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

        <Card id="student-courses" className="mb-6 scroll-mt-6">
          <h3 className="text-lg font-bold text-gray-900">Course Registration</h3>
          <p className="mb-4 text-sm text-gray-500">Register for active courses in your department, academic level, session, and semester. Courses can be registered before a lecturer is assigned.</p>
          {courseNotice && <p role="status" className="mb-3 text-sm text-primary-700">{courseNotice}</p>}
          {enrolledCourses.length > 0 && <div className="mb-4">
            <h4 className="mb-2 text-sm font-semibold text-gray-700">Your registered courses</h4>
            <div className="grid gap-2 md:grid-cols-2">{enrolledCourses.map((course) => <div key={course._id} className="flex items-center justify-between gap-3 rounded-lg bg-green-50 px-3 py-2"><span className="text-sm text-green-900">{course.code} · {course.title}</span><Button variant="secondary" disabled={courseActionId === course._id} onClick={() => handleCourseUnregister(course)}>{courseActionId === course._id ? 'Please wait...' : 'Unregister'}</Button></div>)}</div>
          </div>}
          {availableCourses.length === 0 ? (
            <p className="text-sm text-gray-500">No unregistered active courses are available for your academic level and current semester right now.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {availableCourses.map((course) => (
                <div key={course._id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div><p className="font-semibold">{course.code} · {course.title}</p><p className="text-xs text-gray-500">{course.academicLevelId?.name} · {course.semester} semester · {course.academicSessionId?.name}</p></div>
                  <Button disabled={courseActionId === course._id} onClick={() => handleCourseRegistration(course._id)}>{courseActionId === course._id ? 'Please wait...' : 'Register'}</Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Stats Cards */}
        <div id="student-stats" className="grid scroll-mt-6 grid-cols-1 gap-6 md:grid-cols-3 mb-6">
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
        <Card id="student-token" className="mb-6 scroll-mt-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Submit Attendance Token</h3>
          <p className="mb-4 text-sm text-gray-600">Enter the current token displayed by your lecturer. Tokens refresh regularly, so submit the latest one while the attendance session is active.</p>
          <form onSubmit={(event) => { event.preventDefault(); handleScan(sessionToken.trim()); }} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1 text-sm font-medium text-gray-700">
              Session token
              <input
                className="input-field mt-1"
                value={sessionToken}
                onChange={(event) => setSessionToken(event.target.value)}
                placeholder="Paste the token from your lecturer"
                autoComplete="off"
                required
              />
            </label>
            <Button type="submit" disabled={submittingAttendance || !sessionToken.trim()}>
              <QrCode className="mr-2 inline h-4 w-4" />
              {submittingAttendance ? 'Submitting...' : 'Submit Token'}
            </Button>
          </form>

          {scanMessage && (
            <p role="status" className="mt-4 text-center text-sm text-gray-700">
              {scanMessage}
            </p>
          )}

          {/* Recent Attendance */}
          <Card id="student-history" className="scroll-mt-6">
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
    </div>
  );
};

export default StudentDashboard;
