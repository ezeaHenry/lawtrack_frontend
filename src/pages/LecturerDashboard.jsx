import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { lecturerService } from '../services/lecturerService';
import { attendanceService } from '../services/attendanceService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import { QrCode, Users, LogOut, BookOpen, Play, Square, LayoutDashboard, CalendarDays, GraduationCap } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { io } from 'socket.io-client';
import ProfileButton from '../components/common/ProfileButton';
import DashboardSidebar from '../components/common/DashboardSidebar';

const LecturerDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [sessionDuration, setSessionDuration] = useState(60);
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [studentForm, setStudentForm] = useState({ firstName:'', middleName:'', lastName:'', matricNumber:'', email:'', phoneNumber:'', gender:'MALE', academicLevelId:'', academicSessionId:'', semester:'FIRST', courseIds:[] });
  const [invitation, setInvitation] = useState(null);
  const [academicLevels, setAcademicLevels] = useState([]);
  const [academicSessions, setAcademicSessions] = useState([]);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
    const registrationSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', { withCredentials: true });
    registrationSocket.on('course-registration-updated', loadLecturerStudents);
    const interval = setInterval(() => {
      loadActiveSessions();
      loadLecturerStudents();
    }, 10000);
    return () => {
      clearInterval(interval);
      registrationSocket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeSessionId) return undefined;

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', { withCredentials: true });
    socket.emit('join-session', activeSessionId);

    const rotation = setInterval(async () => {
      try {
        const result = await attendanceService.rotateSessionToken(activeSessionId);
        setQrCode(result.data.sessionToken);
      } catch (error) {
        if (error.response?.status === 403) {
          setActiveSessionId(null);
          setQrCode(null);
          await loadActiveSessions();
        }
      }
    }, 30000);

    return () => {
      clearInterval(rotation);
      socket.disconnect();
    };
  }, [activeSessionId]);

  const loadDashboardData = async () => {
    try {
      const [profileRes, coursesRes, academicOptionsRes] = await Promise.all([
        lecturerService.getProfile(),
        lecturerService.getAssignedCourses(),
        lecturerService.getAcademicOptions(),
      ]);
      setProfile(profileRes.data.lecturer);
      setCourses(coursesRes.data.courses);
      setAcademicLevels(academicOptionsRes.data.levels || []);
      setAcademicSessions(academicOptionsRes.data.sessions || []);
      await loadLecturerStudents();
      await loadActiveSessions();
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLecturerStudents = async () => {
    try {
      const res = await lecturerService.getStudents();
      setStudents(res.data.students || []);
    } catch (error) {
      console.error('Failed to load lecturer students:', error);
    }
  };

  const loadActiveSessions = async () => {
    try {
      const res = await attendanceService.getActiveSessions();
      setActiveSessions(res.data.sessions);
    } catch (error) {
      console.error('Failed to load active sessions:', error);
    }
  };

  const handleStartSession = async () => {
    if (!selectedCourse) {
      alert('Please select a course');
      return;
    }

    try {
      const res = await attendanceService.startSession({
        courseId: selectedCourse,
        durationMinutes: sessionDuration,
      });
      
      setQrCode(res.data.session.sessionToken);
      setActiveSessionId(res.data.session.id);
      loadActiveSessions();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to start session');
    }
  };

  const handleCloseSession = async (sessionId) => {
    if (!confirm('Are you sure you want to close this attendance session?')) {
      return;
    }

    try {
      await attendanceService.closeSession(sessionId);
      setQrCode(null);
      setActiveSessionId(null);
      loadActiveSessions();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to close session');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleRegisterStudent = async (event) => {
    event.preventDefault();
    try {
      const res = await lecturerService.registerStudent(studentForm);
      setInvitation({ matricNumber: res.data.student.matricNumber, activationToken: res.data.activationToken });
      setStudentFormOpen(false);
      await loadLecturerStudents();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to register student');
    }
  };

  const toggleStudentStatus = async (student) => {
    const status = student.student.userId?.accountStatus === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE';
    await lecturerService.updateStudentStatus(student.student._id, status);
    await loadLecturerStudents();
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
            <p className="text-sm text-gray-600">Lecturer Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <ProfileButton profile={profile} onUpdated={setProfile} />
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="w-4 h-4 inline mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
      <DashboardSidebar role="lecturer" navigation={[
        { id: 'lecturer-overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'lecturer-attendance', label: 'Take attendance', icon: QrCode },
        { id: 'lecturer-sessions', label: 'Active sessions', icon: CalendarDays },
        { id: 'lecturer-students', label: 'My students', icon: GraduationCap },
      ]} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Stats */}
        <div id="lecturer-overview" className="grid scroll-mt-6 grid-cols-1 gap-6 md:grid-cols-3 mb-6">
          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Assigned Courses</p>
                <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-full">
                <QrCode className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{activeSessions.length}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 p-3 rounded-full">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Students</p>
                <p className="text-2xl font-bold text-gray-900">
                  {students.length}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Start New Session */}
        <Card id="lecturer-attendance" className="mb-6 scroll-mt-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Start Attendance Session</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Course</label>
              <select
                className="input-field"
                value={selectedCourse || ''}
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                <option value="">-- Select Course --</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.code} - {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
              <input
                type="number"
                className="input-field"
                value={sessionDuration}
                onChange={(e) => setSessionDuration(parseInt(e.target.value))}
                min="5"
                max="300"
              />
            </div>

            <div className="flex items-end">
              <Button onClick={handleStartSession} className="w-full">
                <Play className="w-4 h-4 inline mr-2" />
                Start Session
              </Button>
            </div>
          </div>

          {qrCode && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-sm text-gray-600 mb-2">QR Code Token (for demo):</p>
              <div className="flex justify-center mb-4">
                <QRCodeSVG value={qrCode} size={220} level="M" includeMargin />
              </div>
              <code className="bg-white px-3 py-2 rounded border block mb-4 break-all">{qrCode}</code>
            </div>
          )}
        </Card>

        {/* Active Sessions */}
        <Card id="lecturer-sessions" className="scroll-mt-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Active Sessions</h3>
          
          {activeSessions.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No active sessions</p>
          ) : (
            <div className="space-y-4">
              {activeSessions.map((session) => (
                <div key={session._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {session.courseId?.code} - {session.courseId?.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        Started: {new Date(session.startTime).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">
                        Ends: {new Date(session.endTime).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="danger"
                      onClick={() => handleCloseSession(session._id)}
                    >
                      <Square className="w-4 h-4 inline mr-2" />
                      Close
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Student Management */}
        <Card id="lecturer-students" className="mb-6 scroll-mt-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">My Students</h3>
              <p className="text-sm text-gray-500">Registered under your assigned courses</p>
            </div>
          </div>
          {invitation && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-sm">
              <b>Secure activation invitation</b>
              <div>Matric: <code>{invitation.matricNumber}</code></div>
              <div>Token: <code className="break-all">{invitation.activationToken}</code></div>
            </div>
          )}
          {students.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No registered students yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="py-3">Student</th>
                    <th>Matric</th>
                    <th>Courses</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(({student,courses:studentCourses}) => (
                    <tr key={student._id} className="border-b">
                      <td className="py-3">
                        <b>{student.firstName} {student.lastName}</b>
                        <div className="text-xs text-gray-500">{student.email}</div>
                      </td>
                      <td>{student.matricNumber}</td>
                      <td>{studentCourses.map(c => c?.code).filter(Boolean).join(', ')}</td>
                      <td>{student.userId?.accountStatus || 'PENDING_ACTIVATION'}</td>
                      <td>
                        <Button variant="secondary" className="px-2 py-1" onClick={() => toggleStudentStatus({student})}>
                          {student.userId?.accountStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Register Student Modal */}
        <Modal
          isOpen={studentFormOpen}
          onClose={() => setStudentFormOpen(false)}
          className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4">Register New Student</h3>
          
          <form onSubmit={handleRegisterStudent}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={studentForm.firstName}
                  onChange={(e) => setStudentForm({ ...studentForm, firstName: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={studentForm.lastName}
                  onChange={(e) => setStudentForm({ ...studentForm, lastName: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Middle Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={studentForm.middleName}
                  onChange={(e) => setStudentForm({ ...studentForm, middleName: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Matric Number</label>
                <input
                  type="text"
                  className="input-field"
                  value={studentForm.matricNumber}
                  onChange={(e) => setStudentForm({ ...studentForm, matricNumber: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  className="input-field"
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  className="input-field"
                  value={studentForm.phoneNumber}
                  onChange={(e) => setStudentForm({ ...studentForm, phoneNumber: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select
                  className="input-field"
                  value={studentForm.gender}
                  onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value })}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Academic Level</label>
                <select
                  className="input-field"
                  value={studentForm.academicLevelId}
                  onChange={(e) => setStudentForm({ ...studentForm, academicLevelId: e.target.value })}
                  required
                >
                  <option value="">-- Select Academic Level --</option>
                  {academicLevels.map((level) => (
                    <option key={level._id} value={level._id}>{level.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Academic Session</label>
                <select
                  className="input-field"
                  value={studentForm.academicSessionId}
                  onChange={(e) => setStudentForm({ ...studentForm, academicSessionId: e.target.value })}
                  required
                >
                  <option value="">-- Select Academic Session --</option>
                  {academicSessions.map((session) => (
                    <option key={session._id} value={session._id}>{session.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                <select
                  className="input-field"
                  value={studentForm.semester}
                  onChange={(e) => setStudentForm({ ...studentForm, semester: e.target.value })}
                  required
                >
                  <option value="FIRST">First Semester</option>
                  <option value="SECOND">Second Semester</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Courses</label>
                <select
                  className="input-field"
                  multiple
                  value={studentForm.courseIds}
                  onChange={(e) => setStudentForm({ ...studentForm, courseIds: Array.from(e.target.selectedOptions, option => option.value) })}
                >
                  <option value="">-- Select Courses --</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.code} - {course.title}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Hold down the Ctrl (Windows) or Command (Mac) button to select multiple courses.</p>
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="secondary" onClick={() => setStudentFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Register Student
              </Button>
            </div>
          </form>

          {invitation && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg text-green-800">
              <p className="text-sm font-medium mb-2">Student registered successfully!</p>
              <p className="text-sm">
                Matric Number: <strong>{invitation.matricNumber}</strong>
              </p>
              <p className="text-sm">
                Activation Token: <strong>{invitation.activationToken}</strong>
              </p>
            </div>
          )}
        </Modal>
      </main>
      </div>
    </div>
  );
};

export default LecturerDashboard;
