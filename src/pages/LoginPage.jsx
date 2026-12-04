import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    matricNumber: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };
  //hey there

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const credentials = {
        password: formData.password,
      };

      if (formData.email) {
        credentials.email = formData.email;
      } else if (formData.matricNumber) {
        credentials.matricNumber = formData.matricNumber;
      } else {
        setError('Please enter either email or matric number');
        setLoading(false);
        return;
      }

      const response = await login(credentials);
      const user = response.data.user;

      // Redirect based on role and account status
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (user.role === 'LECTURER') {
        navigate('/lecturer/dashboard');
      } else if (user.role === 'STUDENT') {
        if (user.accountStatus === 'PENDING_ACTIVATION') {
          navigate('/activate', { state: { matricNumber: user.matricNumber } });
        } else {
          navigate('/student/dashboard');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-900 mb-2">LAWTRACK</h1>
          <p className="text-gray-600">UNIZIK Law Department Attendance</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <Input
            label="Email (for Admin/Lecturer)"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="admin@lawtrack.unizik.edu.ng"
          />

          <div className="text-center text-gray-500 my-2">- OR -</div>

          <Input
            label="Matric Number (for Students)"
            name="matricNumber"
            value={formData.matricNumber}
            onChange={handleChange}
            placeholder="2024001"
          />

          <Input
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            required
          />

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600 space-y-2">
          <div>
            <Link to="/activate" className="text-primary-600 hover:text-primary-700">
              Activate your lecturer-created account
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
