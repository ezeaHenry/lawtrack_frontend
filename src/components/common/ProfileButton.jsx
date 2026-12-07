import { useEffect, useState } from 'react';
import { Camera, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import Button from './Button';
import Modal from './Modal';

const ProfileButton = ({ onUpdated }) => {
  const { user, updateUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ firstName: '', middleName: '', lastName: '', email: '', phoneNumber: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const applyProfile = (nextProfile) => {
    setProfile(nextProfile);
    setForm({
      firstName: nextProfile.firstName || '',
      middleName: nextProfile.middleName || '',
      lastName: nextProfile.lastName || '',
      email: nextProfile.email || '',
      phoneNumber: nextProfile.phoneNumber || '',
    });
    updateUser(nextProfile);
    onUpdated?.(nextProfile);
  };

  useEffect(() => {
    if (!open) return;
    setError('');
    setNotice('');
    setLoading(true);
    authService.getProfile()
      .then((response) => applyProfile(response.data.profile))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Could not load your profile.'))
      .finally(() => setLoading(false));
  // Load a fresh MongoDB profile each time the modal opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const response = await authService.updateProfile(form);
      applyProfile(response.data.profile);
      setNotice('Profile information saved.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update your profile.');
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    if (passwords.newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await authService.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setNotice('Password changed successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not change your password.');
    } finally {
      setLoading(false);
    }
  };

  const changePicture = async (event) => {
    const picture = event.target.files?.[0];
    event.target.value = '';
    if (!picture) return;
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const response = await authService.uploadProfilePicture(picture);
      const updatedProfile = { ...profile, profilePicture: response.data.profilePicture };
      applyProfile(updatedProfile);
      setNotice('Profile picture updated.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update your picture.');
    } finally {
      setLoading(false);
    }
  };

  const displayName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'My Profile';
  const profilePicture = profile?.profilePicture || user?.profilePicture;

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {profilePicture ? (
          <img src={profilePicture} alt="" className="mr-2 inline-block h-6 w-6 rounded-full border border-neutral-200 object-cover align-middle" />
        ) : (
          <UserCircle className="mr-2 inline h-4 w-4" />
        )}
        Profile
      </Button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="My Profile" className="max-w-3xl">
        {loading && !profile ? <p className="text-gray-500">Loading profile…</p> : profile && (
          <div className="space-y-6">
            {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            {notice && <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{notice}</div>}
            <div className="flex items-center gap-4">
              {profile.profilePicture ? (
                <img src={profile.profilePicture} alt={`${displayName} profile`} className="h-20 w-20 rounded-full object-cover border" />
              ) : (
                <div className="h-20 w-20 rounded-full bg-primary-50 text-primary-700 flex items-center justify-center"><UserCircle className="h-12 w-12" /></div>
              )}
              <div>
                <p className="font-semibold text-gray-900">{displayName}</p>
                <p className="text-sm text-gray-500">{profile.role} · {profile.email}</p>
                <label className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-primary-700 cursor-pointer">
                  <Camera className="h-4 w-4" /> Change picture
                  <input type="file" accept="image/*" className="sr-only" onChange={changePicture} />
                </label>
                <p className="text-xs text-gray-500">Choose any common picture format, up to 10 MB. Pictures are resized automatically.</p>
              </div>
            </div>

            <section>
              <h3 className="font-semibold text-gray-900 mb-3">Account information</h3>
              <form onSubmit={saveProfile} className="grid sm:grid-cols-2 gap-3">
                <label className="text-sm text-gray-600">First name<input className="input-field mt-1" required maxLength={80} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></label>
                <label className="text-sm text-gray-600">Middle name<input className="input-field mt-1" maxLength={80} value={form.middleName} onChange={(e) => setForm({ ...form, middleName: e.target.value })} /></label>
                <label className="text-sm text-gray-600">Last name<input className="input-field mt-1" required maxLength={80} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></label>
                <label className="text-sm text-gray-600">Phone number<input className="input-field mt-1" maxLength={30} value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} /></label>
                <label className="text-sm text-gray-600 sm:col-span-2">Login email<input className="input-field mt-1" type="email" required maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
                <div className="sm:col-span-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                  {profile.matricNumber && <p>Registration number: {profile.matricNumber}</p>}
                  {profile.staffId && <p>Staff ID: {profile.staffId}</p>}
                  {profile.departmentId?.name && <p>Department: {profile.departmentId.name}</p>}
                  {profile.academicLevelId?.name && <p>Academic level: {profile.academicLevelId.name}</p>}
                  {profile.currentSessionId?.name && <p>Academic session: {profile.currentSessionId.name}</p>}
                  <p>Account status: {profile.accountStatus}</p>
                </div>
                <div className="sm:col-span-2 flex justify-end"><Button type="submit" disabled={loading}>Save profile</Button></div>
              </form>
            </section>

            <section className="border-t pt-5">
              <h3 className="font-semibold text-gray-900 mb-3">Change password</h3>
              <form onSubmit={changePassword} className="grid sm:grid-cols-3 gap-3">
                <label className="text-sm text-gray-600">Current password<input className="input-field mt-1" type="password" autoComplete="current-password" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} /></label>
                <label className="text-sm text-gray-600">New password<input className="input-field mt-1" type="password" autoComplete="new-password" minLength={6} required value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} /></label>
                <label className="text-sm text-gray-600">Confirm new password<input className="input-field mt-1" type="password" autoComplete="new-password" minLength={6} required value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} /></label>
                <div className="sm:col-span-3 flex justify-end"><Button type="submit" disabled={loading}>Update password</Button></div>
              </form>
            </section>
          </div>
        )}
      </Modal>
    </>
  );
};

export default ProfileButton;
