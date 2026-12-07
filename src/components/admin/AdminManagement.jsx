import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Upload, Download, Users, Edit, Eye, UserCheck, UserX, Building, BookOpen } from 'lucide-react';
import * as XLSX from 'xlsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Card from '../common/Card';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { adminService } from '../../services/adminService';

const empty = (value) => value ?? '';

const StatCards = ({ items }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
    {items.map((item) => (
      <Card key={item.label} className="min-h-28">
        <div className="flex items-center justify-between">
          <div><p className="text-sm text-gray-500">{item.label}</p><p className="text-2xl font-bold text-primary-900 mt-1">{item.value}</p></div>
          <div className="p-3 rounded-lg bg-primary-50 text-primary-700">{item.icon}</div>
        </div>
      </Card>
    ))}
  </div>
);

export function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [levels, setLevels] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [catalogsLoading, setCatalogsLoading] = useState(false);
  const [catalogsError, setCatalogsError] = useState('');
  const [overview, setOverview] = useState(null);
  const [search, setSearch] = useState('');
  const [levelId, setLevelId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ firstName:'', middleName:'', lastName:'', matricNumber:'', email:'', phoneNumber:'', gender:'MALE', dateOfBirth:'', departmentId:'', academicLevelId:'', academicSessionId:'', currentSemester:'FIRST' });
  const [invitation, setInvitation] = useState(null);

  const loadCatalogs = useCallback(async () => {
    setCatalogsLoading(true);
    setCatalogsError('');
    try {
      const [levelRes, departmentRes, sessionRes] = await Promise.all([
        adminService.getAcademicLevels(),
        adminService.getDepartments(),
        adminService.getAcademicSessions(),
      ]);
      setLevels(levelRes.data.levels || []);
      setDepartments(departmentRes.data.departments || []);
      setSessions(sessionRes.data.sessions || []);
    } catch (error) {
      setCatalogsError(error.response?.data?.message || 'Could not load departments, academic levels, and sessions. Please check your connection and try again.');
      setLevels([]);
      setDepartments([]);
      setSessions([]);
    } finally {
      setCatalogsLoading(false);
    }
  }, []);

  const load = useCallback(async () => {
    const [studentResult, overviewResult] = await Promise.allSettled([
      adminService.getStudents({ search, academicLevelId: levelId, departmentId }),
      adminService.getManagementOverview(),
    ]);
    if (studentResult.status === 'fulfilled') setStudents(studentResult.value.data.students || []);
    if (overviewResult.status === 'fulfilled') setOverview(overviewResult.value.data);
  }, [search, levelId, departmentId]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadCatalogs(); }, [loadCatalogs]);

  const openStudentForm = async () => {
    setOpen(true);
    await loadCatalogs();
  };

  const create = async (event) => {
    event.preventDefault();
    const res = await adminService.createStudent(form);
    setInvitation({ matricNumber: res.data.student.matricNumber, activationToken: res.data.activationToken, expiresAt: res.data.activationExpiresAt });
    setOpen(false);
    setForm({ firstName:'', middleName:'', lastName:'', matricNumber:'', email:'', phoneNumber:'', gender:'MALE', dateOfBirth:'', departmentId:'', academicLevelId:'', academicSessionId:'', currentSemester:'FIRST' });
    await load();
  };

  const toggleStatus = async (student) => {
    const status = student.userId?.accountStatus === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE';
    await adminService.updateStudentStatus(student._id, { accountStatus: status }); await load();
  };

  const exportRows = () => {
    const rows = students.map((s) => ({ Name:`${s.firstName} ${s.middleName || ''} ${s.lastName}`, Matric:s.matricNumber, Email:s.email, Phone:s.phoneNumber, Level:s.academicLevelId?.name, Department:s.departmentId?.name, Session:s.currentSessionId?.name, Status:s.userId?.accountStatus || 'PENDING' }));
    const sheet = XLSX.utils.json_to_sheet(rows); const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, 'Students'); XLSX.writeFile(book, 'lawtrack-students.xlsx');
  };

  return <div>
    <div className="flex justify-between items-center mb-5"><div><h2 className="text-xl font-bold text-primary-900">Student Management</h2><p className="text-sm text-gray-500">Register, verify and monitor student accounts</p></div><div className="flex gap-2"><Button variant="secondary" onClick={exportRows}><Download className="w-4 h-4 mr-2"/>Export</Button><Button onClick={openStudentForm}><Plus className="w-4 h-4 mr-2"/>Add Student</Button></div></div>
    <StatCards items={[{label:'Registered',value:overview?.students||0,icon:<Users/>},{label:'Active',value:overview?.activeStudents||0,icon:<UserCheck/>},{label:'Inactive',value:overview?.inactiveStudents||0,icon:<UserX/>},{label:'Pending',value:overview?.pendingStudents||0,icon:<Search/>}]}/>
    <Card>
      <div className="grid md:grid-cols-4 gap-3 mb-4"><label className="relative"><Search className="w-4 h-4 absolute left-3 top-3 text-gray-400"/><input className="input-field pl-9" placeholder="Search name or matric number" value={search} onChange={(e)=>setSearch(e.target.value)}/></label><select className="input-field" value={levelId} onChange={(e)=>setLevelId(e.target.value)}><option value="">All levels</option>{levels.map(l=><option key={l._id} value={l._id}>{l.name}</option>)}</select><select className="input-field" value={departmentId} onChange={(e)=>setDepartmentId(e.target.value)}><option value="">All departments</option>{departments.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}</select><label className="btn-secondary flex items-center justify-center cursor-pointer"><Upload className="w-4 h-4 mr-2"/>Import CSV<input type="file" accept=".csv" className="hidden"/></label></div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-gray-500"><th className="py-3">Student</th><th>Matric No.</th><th>Level</th><th>Department</th><th>Session</th><th>Status</th><th>Actions</th></tr></thead><tbody>{students.map(s=><tr key={s._id} className="border-b"><td className="py-3"><b>{s.firstName} {s.lastName}</b><div className="text-xs text-gray-500">{s.email}</div></td><td>{s.matricNumber}</td><td>{s.academicLevelId?.name}</td><td>{s.departmentId?.name}</td><td>{s.currentSessionId?.name}</td><td><span className="px-2 py-1 rounded-full text-xs bg-gray-100">{s.accountActivated?'ACTIVATED':'PENDING'}</span></td><td><Button variant="secondary" className="mr-1 px-2 py-1"><Eye className="w-4 h-4"/></Button><Button variant="secondary" className="px-2 py-1" onClick={()=>toggleStatus(s)}>{s.accountActivated?<UserX className="w-4 h-4"/>:<UserCheck className="w-4 h-4"/>}</Button></td></tr>)}</tbody></table></div>
    </Card>
    {invitation && <Card className="my-4 border border-amber-300 bg-amber-50">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-amber-900">Secure student activation invitation</h3>
          <p className="mt-1 text-sm text-amber-800">Share with {invitation.matricNumber}. This token is displayed only once and expires {new Date(invitation.expiresAt).toLocaleString()}.</p>
          <p className="mt-2 break-all rounded bg-white p-2 font-mono text-sm">{invitation.activationToken}</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => setInvitation(null)}>Dismiss</Button>
      </div>
    </Card>}
    <Modal isOpen={open} onClose={()=>setOpen(false)} title="Add New Student" className="max-w-3xl">
      <form onSubmit={create} className="grid md:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto">
        {catalogsError && <p className="md:col-span-2 rounded bg-red-50 p-3 text-sm text-red-700">{catalogsError}</p>}
        <input className="input-field" required placeholder="First name" value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})}/>
        <input className="input-field" placeholder="Middle name" value={form.middleName} onChange={e=>setForm({...form,middleName:e.target.value})}/>
        <input className="input-field" required placeholder="Last name" value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})}/>
        <input className="input-field" required placeholder="Matriculation number" value={form.matricNumber} onChange={e=>setForm({...form,matricNumber:e.target.value})}/>
        <input className="input-field" required type="email" placeholder="Email address" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
        <input className="input-field" required placeholder="Phone number" value={form.phoneNumber} onChange={e=>setForm({...form,phoneNumber:e.target.value})}/>
        <select className="input-field" value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option value="MALE">Male</option><option value="FEMALE">Female</option></select>
        <input className="input-field" type="date" value={form.dateOfBirth} onChange={e=>setForm({...form,dateOfBirth:e.target.value})}/>
        <select className="input-field" required disabled={catalogsLoading || departments.length === 0} value={form.departmentId} onChange={e=>setForm({...form,departmentId:e.target.value})}><option value="">{catalogsLoading ? 'Loading departments...' : departments.length ? 'Department' : 'No departments found'}</option>{departments.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}</select>
        <select className="input-field" required disabled={catalogsLoading || levels.length === 0} value={form.academicLevelId} onChange={e=>setForm({...form,academicLevelId:e.target.value})}><option value="">{catalogsLoading ? 'Loading academic levels...' : levels.length ? 'Academic level' : 'No academic levels found'}</option>{levels.map(l=><option key={l._id} value={l._id}>{l.name}</option>)}</select>
        <select className="input-field" required disabled={catalogsLoading || sessions.length === 0} value={form.academicSessionId} onChange={e=>setForm({...form,academicSessionId:e.target.value})}><option value="">{catalogsLoading ? 'Loading academic sessions...' : sessions.length ? 'Academic session' : 'No academic sessions found'}</option>{sessions.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select>
        <div className="md:col-span-2 flex justify-end gap-2">
          <Button variant="secondary" type="button" onClick={()=>setOpen(false)}>Cancel</Button>
          <Button type="submit" disabled={catalogsLoading || !departments.length || !levels.length || !sessions.length}>Create Student</Button>
        </div>
      </form>
    </Modal>
  </div>;
}

export function LecturerManagement() {
  const [lecturers, setLecturers] = useState([]); const [departments, setDepartments] = useState([]); const [courses, setCourses] = useState([]); const [search, setSearch] = useState(''); const [open, setOpen] = useState(false); const [overview, setOverview] = useState(null);
  const [form, setForm] = useState({ firstName:'', middleName:'', lastName:'', gender:'MALE', email:'', phoneNumber:'', residentialAddress:'', staffId:'', qualification:'', rank:'', departmentId:'', employmentStatus:'FULL_TIME', dateOfAppointment:'', password:'', courseIds:[] });
  const load = async () => { const [lr, dr, cr, ov] = await Promise.all([adminService.getLecturers({ search }), adminService.getDepartments(), adminService.getCourses(), adminService.getManagementOverview()]); setLecturers(lr.data.lecturers||[]); setDepartments(dr.data.departments||[]); setCourses(cr.data.courses||[]); setOverview(ov.data); };
  useEffect(()=>{load()},[search]);
  const openLecturerForm = async () => { setOpen(true); await load(); };
  const create = async (e)=>{e.preventDefault(); await adminService.createLecturer(form); setOpen(false); await load();};
  const toggle = async (lecturer)=>{ await adminService.updateLecturerStatus(lecturer._id,{accountStatus:lecturer.userId?.accountStatus==='ACTIVE'?'DEACTIVATED':'ACTIVE'}); await load(); };
  const departmentCourses = courses.filter((course) =>
    (course.departmentId?._id || course.departmentId) === form.departmentId && course.status !== 'INACTIVE'
  );
  return <div><div className="flex justify-between mb-5"><div><h2 className="text-xl font-bold">Lecturer Management</h2><p className="text-sm text-gray-500">Manage lecturer accounts and course assignments</p></div><Button onClick={openLecturerForm}><Plus className="w-4 h-4 mr-2"/>Add Lecturer</Button></div><StatCards items={[{label:'Total',value:overview?.lecturers||0,icon:<Users/>},{label:'Active',value:overview?.activeLecturers||0,icon:<UserCheck/>},{label:'Inactive',value:overview?.inactiveLecturers||0,icon:<UserX/>},{label:'With Courses',value:overview?.lecturers||0,icon:<BookOpen/>}]}/><Card><input className="input-field mb-4" placeholder="Search lecturers" value={search} onChange={e=>setSearch(e.target.value)}/><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-gray-500"><th className="py-3">Lecturer</th><th>Staff ID</th><th>Rank</th><th>Department</th><th>Status</th><th>Actions</th></tr></thead><tbody>{lecturers.map(l=><tr key={l._id} className="border-b"><td className="py-3"><b>{l.title} {l.firstName} {l.lastName}</b><div className="text-xs text-gray-500">{l.userId?.email}</div></td><td>{l.staffId}</td><td>{l.rank||l.title||'-'}</td><td>{l.departmentId?.name}</td><td>{l.userId?.accountStatus}</td><td><Button variant="secondary" className="mr-1 px-2 py-1"><Eye className="w-4 h-4"/></Button><Button variant="secondary" className="px-2 py-1" onClick={()=>toggle(l)}>{l.userId?.accountStatus==='ACTIVE'?<UserX className="w-4 h-4"/>:<UserCheck className="w-4 h-4"/>}</Button></td></tr>)}</tbody></table></div></Card>
  <Modal isOpen={open} onClose={()=>setOpen(false)} title="Add New Lecturer" className="max-w-3xl"><form onSubmit={create} className="grid md:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto"><input className="input-field" required placeholder="First name" value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})}/><input className="input-field" placeholder="Middle name" value={form.middleName} onChange={e=>setForm({...form,middleName:e.target.value})}/><input className="input-field" required placeholder="Last name" value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})}/><select className="input-field" value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option value="MALE">Male</option><option value="FEMALE">Female</option></select><input className="input-field" required type="email" placeholder="Login email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input className="input-field" placeholder="Phone number" value={form.phoneNumber} onChange={e=>setForm({...form,phoneNumber:e.target.value})}/><input className="input-field" placeholder="Lecturer / Staff ID (optional)" value={form.staffId} onChange={e=>setForm({...form,staffId:e.target.value})}/><input className="input-field" placeholder="Academic qualification" value={form.qualification} onChange={e=>setForm({...form,qualification:e.target.value})}/><input className="input-field" placeholder="Academic rank" value={form.rank} onChange={e=>setForm({...form,rank:e.target.value})}/><select className="input-field" required value={form.departmentId} onChange={e=>setForm({...form,departmentId:e.target.value,courseIds:[]})}><option value="">Department</option>{departments.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}</select><select className="input-field" value={form.employmentStatus} onChange={e=>setForm({...form,employmentStatus:e.target.value})}><option value="FULL_TIME">Full-time</option><option value="PART_TIME">Part-time</option><option value="CONTRACT">Contract</option></select><input className="input-field" type="date" value={form.dateOfAppointment} onChange={e=>setForm({...form,dateOfAppointment:e.target.value})}/><input className="input-field md:col-span-2" placeholder="Residential address" value={form.residentialAddress} onChange={e=>setForm({...form,residentialAddress:e.target.value})}/><input className="input-field md:col-span-2" required type="password" placeholder="Lecturer login password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><div className="md:col-span-2"><label className="text-sm font-medium text-gray-700">Assigned Courses<select className="input-field mt-1" multiple required disabled={!form.departmentId || departmentCourses.length === 0} value={form.courseIds} onChange={e=>setForm({...form,courseIds:Array.from(e.target.selectedOptions, option=>option.value)})}>{departmentCourses.map(c=><option key={c._id} value={c._id}>{c.code} - {c.title}</option>)}</select></label><p className="mt-1 text-xs text-gray-500">{!form.departmentId ? 'Select a department to load its active courses.' : departmentCourses.length ? 'Select one or more active courses in this department.' : 'No active courses found for this department. Add a course first.'}</p></div><div className="md:col-span-2 flex justify-end gap-2"><Button variant="secondary" type="button" onClick={()=>setOpen(false)}>Cancel</Button><Button type="submit">Create Lecturer</Button></div></form></Modal></div>;
}

export function CourseManagement() {
  const [courses,setCourses]=useState([]); const [departments,setDepartments]=useState([]); const [levels,setLevels]=useState([]); const [sessions,setSessions]=useState([]); const [search,setSearch]=useState(''); const [levelId,setLevelId]=useState(''); const [open,setOpen]=useState(false); const [overview,setOverview]=useState(null);
  const [form,setForm]=useState({code:'',title:'',description:'',departmentId:'',academicLevelId:'',academicSessionId:'',semester:'FIRST',creditUnits:3,status:'ACTIVE'});
  const load=async()=>{const [cr,dr,lr,sr,ov]=await Promise.all([adminService.getCourses({search,academicLevelId:levelId}),adminService.getDepartments(),adminService.getAcademicLevels(),adminService.getAcademicSessions(),adminService.getManagementOverview()]);setCourses(cr.data.courses||[]);setDepartments(dr.data.departments||[]);setLevels(lr.data.levels||[]);setSessions(sr.data.sessions||[]);setOverview(ov.data)};
  useEffect(()=>{load()},[search,levelId]);
  const openCourseForm=async()=>{setOpen(true);await load()};
  const create=async(e)=>{e.preventDefault();await adminService.createCourse(form);setOpen(false);await load();};
  const toggle=async(course)=>{await adminService.updateCourse(course._id,{status:course.status==='ACTIVE'?'INACTIVE':'ACTIVE'});await load();};
  return <div><div className="flex justify-between mb-5"><div><h2 className="text-xl font-bold">Course Management</h2><p className="text-sm text-gray-500">Configure courses</p></div><Button onClick={openCourseForm}><Plus className="w-4 h-4 mr-2"/>Add Course</Button></div><StatCards items={[{label:'Total',value:overview?.courses||0,icon:<BookOpen/>},{label:'Active',value:overview?.activeCourses||0,icon:<UserCheck/>},{label:'With Lecturer',value:overview?.coursesWithLecturers||0,icon:<Users/>},{label:'Without Lecturer',value:overview?.coursesWithoutLecturers||0,icon:<UserX/>}]}/><Card><div className="grid md:grid-cols-3 gap-3 mb-4"><input className="input-field" placeholder="Search courses" value={search} onChange={e=>setSearch(e.target.value)}/><select className="input-field" value={levelId} onChange={e=>setLevelId(e.target.value)}><option value="">All levels</option>{levels.map(l=><option key={l._id} value={l._id}>{l.name}</option>)}</select><Button variant="secondary"><Download className="w-4 h-4 mr-2"/>Export</Button></div><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-gray-500"><th className="py-3">Course</th><th>Department</th><th>Level</th><th>Semester</th><th>Status</th><th>Actions</th></tr></thead><tbody>{courses.map(c=><tr key={c._id} className="border-b"><td className="py-3"><b>{c.code}</b><div className="text-xs">{c.title}</div></td><td>{c.departmentId?.name}</td><td>{c.academicLevelId?.name}</td><td>{c.semester}</td><td>{c.status||'ACTIVE'}</td><td><Button variant="secondary" className="mr-1 px-2 py-1"><Edit className="w-4 h-4"/></Button><Button variant="secondary" className="px-2 py-1" onClick={()=>toggle(c)}>{c.status==='INACTIVE'?<UserCheck className="w-4 h-4"/>:<UserX className="w-4 h-4"/>}</Button></td></tr>)}</tbody></table></div></Card>
  <Modal isOpen={open} onClose={()=>setOpen(false)} title="Add New Course" className="max-w-3xl"><form onSubmit={create} className="grid md:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto"><input className="input-field" required placeholder="Course code" value={form.code} onChange={e=>setForm({...form,code:e.target.value})}/><input className="input-field" required placeholder="Course title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/><textarea className="input-field md:col-span-2" placeholder="Course description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><select className="input-field" required value={form.departmentId} onChange={e=>setForm({...form,departmentId:e.target.value})}><option value="">Department</option>{departments.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}</select><select className="input-field" required value={form.academicLevelId} onChange={e=>setForm({...form,academicLevelId:e.target.value})}><option value="">Academic level</option>{levels.map(l=><option key={l._id} value={l._id}>{l.name}</option>)}</select><select className="input-field" required value={form.academicSessionId} onChange={e=>setForm({...form,academicSessionId:e.target.value})}><option value="">Academic session</option>{sessions.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select><select className="input-field" value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})}><option value="FIRST">First Semester</option><option value="SECOND">Second Semester</option></select><input className="input-field" type="number" min="1" max="10" value={form.creditUnits} onChange={e=>setForm({...form,creditUnits:Number(e.target.value)})}/><div className="md:col-span-2 flex justify-end gap-2"><Button variant="secondary" type="button" onClick={()=>setOpen(false)}>Cancel</Button><Button type="submit">Create Course</Button></div></form></Modal></div>;
}

export function DepartmentManagement() {
  const [departments,setDepartments]=useState([]); const [overview,setOverview]=useState(null); const [open,setOpen]=useState(false); const [form,setForm]=useState({name:'',code:'',faculty:'Faculty of Law',description:'',headOfDepartment:'',email:'',contactNumber:'',status:'ACTIVE'});
  const load=async()=>{const [dr,ov]=await Promise.all([adminService.getDepartments(),adminService.getManagementOverview()]);setDepartments(dr.data.departments||[]);setOverview(ov.data)};useEffect(()=>{load()},[]);
  const create=async(e)=>{e.preventDefault();await adminService.createDepartment(form);setOpen(false);await load();};
  const toggle=async(d)=>{await adminService.updateDepartment(d._id,{status:d.status==='ACTIVE'?'INACTIVE':'ACTIVE'});await load();};
  return <div><div className="flex justify-between mb-5"><div><h2 className="text-xl font-bold">Department Management</h2><p className="text-sm text-gray-500">Manage academic departments across faculties</p></div><Button onClick={()=>setOpen(true)}><Plus className="w-4 h-4 mr-2"/>Add Department</Button></div><StatCards items={[{label:'Departments',value:departments.length,icon:<Building/>},{label:'Students',value:overview?.students||0,icon:<Users/>},{label:'Lecturers',value:overview?.lecturers||0,icon:<UserCheck/>},{label:'Courses',value:overview?.courses||0,icon:<BookOpen/>}]}/><Card><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-gray-500"><th className="py-3">Department</th><th>Code</th><th>Faculty</th><th>Head</th><th>Status</th><th>Actions</th></tr></thead><tbody>{departments.map(d=><tr key={d._id} className="border-b"><td className="py-3"><b>{d.name}</b><div className="text-xs">{d.email}</div></td><td>{d.code}</td><td>{d.faculty}</td><td>{d.headOfDepartment||'-'}</td><td>{d.status||'ACTIVE'}</td><td><Button variant="secondary" className="px-2 py-1" onClick={()=>toggle(d)}>{d.status==='INACTIVE'?<UserCheck className="w-4 h-4"/>:<UserX className="w-4 h-4"/>}</Button></td></tr>)}</tbody></table></div></Card>
  <Modal isOpen={open} onClose={()=>setOpen(false)} title="Add New Department"><form onSubmit={create} className="space-y-3"><input className="input-field" required placeholder="Department name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input className="input-field" required placeholder="Department code" value={form.code} onChange={e=>setForm({...form,code:e.target.value})}/><input className="input-field" required placeholder="Faculty" value={form.faculty} onChange={e=>setForm({...form,faculty:e.target.value})}/><input className="input-field" placeholder="Head of Department" value={form.headOfDepartment} onChange={e=>setForm({...form,headOfDepartment:e.target.value})}/><input className="input-field" type="email" placeholder="Department email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input className="input-field" placeholder="Contact number" value={form.contactNumber} onChange={e=>setForm({...form,contactNumber:e.target.value})}/><textarea className="input-field" placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={()=>setOpen(false)}>Cancel</Button><Button type="submit">Create Department</Button></div></form></Modal></div>;
}

export function ReportsAndAnalytics() {
  const [data,setData]=useState({records:[],statusCounts:{},total:0}); const [courses,setCourses] = useState([]); const [levels,setLevels] = useState([]); const [departments,setDepartments] = useState([]); const [filters,setFilters] = useState({courseId:'',academicLevelId:'',departmentId:''});
  const load=async()=>{const [report,coursesRes,levelsRes,deptsRes]=await Promise.all([adminService.getReportsAnalytics(filters),adminService.getCourses(),adminService.getAcademicLevels(),adminService.getDepartments()]);setData(report.data);setCourses(coursesRes.data.courses||[]);setLevels(levelsRes.data.levels||[]);setDepartments(deptsRes.data.departments||[])};useEffect(()=>{load()},[filters]);
  const chart=Object.entries(data.statusCounts||{}).map(([name,value])=>({name,value})); const colors=['#1e3a5f','#b45309','#dc2626','#16a34a'];
  const exportReport=()=>{const rows=(data.records||[]).map(r=>({Matric:r.studentId?.matricNumber,Name:`${r.studentId?.firstName||''} ${r.studentId?.lastName||''}`,Course:r.courseId?.code,Date:r.scannedAt?new Date(r.scannedAt).toLocaleDateString:'',Status:r.status}));const sheet=XLSX.utils.json_to_sheet(rows);const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,sheet,'Attendance');XLSX.writeFile(book,'lawtrack-attendance-report.xlsx')};
  return <div><div className="flex justify-between mb-5"><div><h2 className="text-xl font-bold">Reports and Analytics</h2><p className="text-sm text-gray-500">Attendance performance and institutional reporting</p></div><Button onClick={exportReport}><Download className="w-4 h-4 mr-2"/>Export Report</Button></div><div className="grid md:grid-cols-3 gap-3 mb-5"><select className="input-field" value={filters.courseId} onChange={e=>setFilters({...filters,courseId:e.target.value})}><option value="">All courses</option>{courses.map(c=><option key={c._id} value={c._id}>{c.code} - {c.title}</option>)}</select><select className="input-field" value={filters.academicLevelId} onChange={e=>setFilters({...filters,academicLevelId:e.target.value})}><option value="">All levels</option>{levels.map(l=><option key={l._id} value={l._id}>{l.name}</option>)}</select><select className="input-field" value={filters.departmentId} onChange={e=>setFilters({...filters,departmentId:e.target.value})}><option value="">All departments</option>{departments.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}</select></div><div className="grid lg:grid-cols-3 gap-5"><Card><h3 className="font-bold mb-3">Attendance Records</h3><div className="text-4xl font-bold text-primary-900">{data.total}</div></Card><Card className="lg:col-span-2"><h3 className="font-bold mb-3">Attendance Status</h3><div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="value" fill="#1e3a5f" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></Card></div><Card className="mt-5"><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-gray-500"><th className="py-3">Student</th><th>Course</th><th>Date</th><th>Status</th></tr></thead><tbody>{(data.records||[]).slice(0,30).map(r=><tr key={r._id} className="border-b"><td className="py-3">{r.studentId?.firstName} {r.studentId?.lastName}<div className="text-xs text-gray-500">{r.studentId?.matricNumber}</div></td><td>{r.courseId?.code}</td><td>{r.scannedAt?new Date(r.scannedAt).toLocaleString():'-'}</td><td>{r.status}</td></tr>)}</tbody></table></div></Card></div>;
}
