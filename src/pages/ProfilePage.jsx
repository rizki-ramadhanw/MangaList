import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../database/firebase';
import { updateProfile, updateEmail, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';

const COLORS = {
  backgroundDark: '#1A1021',
  searchBackground: '#2E2B38',
  primaryPurple: '#8A2BE2',
  textWhite: '#F0F0F0',
  textMuted: '#A0A0A0',
  inputBackground: '#2A2438',
  borderColor: '#5F5F5F',
};

function ProfilePage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!auth.currentUser) {
      navigate('/login');
      return;
    }

    setUsername(auth.currentUser.displayName || '');
    setEmail(auth.currentUser.email || '');
  }, [navigate]);

  const updateReviewsUsername = async (newUsername) => {
    try {
      const reviewsRef = collection(db, 'mangaReviews');
      const q = query(reviewsRef, where('userId', '==', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      
      const updatePromises = [];
      querySnapshot.forEach((document) => {
        const reviewRef = doc(db, 'mangaReviews', document.id);
        updatePromises.push(updateDoc(reviewRef, { userName: newUsername }));
      });
      
      await Promise.all(updatePromises);
    } catch (err) {
      console.error('Error updating reviews username:', err);
      throw err;
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const user = auth.currentUser;
      let needsReauth = false;
      let updates = [];

      if (username.trim() !== user.displayName) {
        updates.push(
          updateProfile(user, { displayName: username.trim() })
            .then(() => updateReviewsUsername(username.trim()))
        );
      }

      if (email !== user.email) {
        if (!currentPassword) {
          setError('Current password is required to change email.');
          setLoading(false);
          return;
        }
        needsReauth = true;
        updates.push(updateEmail(user, email));
      }

      if (newPassword) {
        if (!currentPassword) {
          setError('Current password is required to change password.');
          setLoading(false);
          return;
        }
        if (newPassword !== confirmPassword) {
          setError('New passwords do not match.');
          setLoading(false);
          return;
        }
        if (newPassword.length < 6) {
          setError('New password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        needsReauth = true;
        updates.push(updatePassword(user, newPassword));
      }

      if (needsReauth) {
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);
      }

      await Promise.all(updates);

      setSuccess('Profile updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      await user.reload();
      setUsername(user.displayName || '');
      setEmail(user.email || '');

    } catch (err) {
      console.error('Error updating profile:', err);
      if (err.code === 'auth/wrong-password') {
        setError('Current password is incorrect.');
      } else if (err.code === 'auth/requires-recent-login') {
        setError('Please log out and log in again before changing email or password.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('This email is already in use by another account.');
      } else {
        setError(err.message.replace('Firebase: ', ''));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen pt-24 pb-12"
      style={{ backgroundColor: COLORS.backgroundDark, color: COLORS.textWhite }}
    >
      <style>
        {`
          .custom-input::placeholder {
            color: #888 !important;
            opacity: 1;
          }
          .custom-input:focus {
            background-color: ${COLORS.inputBackground} !important;
            color: ${COLORS.textWhite} !important;
            border-color: ${COLORS.primaryPurple} !important;
            box-shadow: 0 0 0 0.25rem rgba(139, 61, 255, 0.25) !important;
            outline: none;
          }
          .custom-input {
            background-color: ${COLORS.inputBackground};
            border: 1px solid ${COLORS.borderColor};
            border-radius: 12px;
            color: ${COLORS.textWhite};
            height: 55px;
            padding-left: 20px;
            font-size: 16px;
            box-shadow: none;
          }
        `}
      </style>

      <div className="w-full max-w-2xl mx-auto px-4 sm:px-5">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-2">
            Profile Settings
          </h1>
          <p className="text-lg" style={{ color: COLORS.textMuted }}>
            Manage your account information
          </p>
        </div>
        {success && (
          <div className="bg-green-900/30 border border-green-500 text-green-200 px-4 py-3 rounded-lg mb-6">
            {success}
          </div>
        )}
        {error && (
          <div className="bg-red-900/30 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}
        <form onSubmit={handleSaveProfile}>
          <div
            className="rounded-lg p-6 mb-6"
            style={{ backgroundColor: COLORS.searchBackground }}
          >
            <h2 className="text-xl font-bold mb-5">Account Information</h2>
            <div className="mb-4">
              <label className="text-white font-semibold block mb-2">
                Username
              </label>
              <input
                type="text"
                placeholder="Enter your username"
                className="custom-input w-full"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                required
              />
              <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}>
                This will update your name on all reviews
              </p>
            </div>
            <div className="mb-4">
              <label className="text-white font-semibold block mb-2">
                Email
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className="custom-input w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>
          <div
            className="rounded-lg p-6 mb-6"
            style={{ backgroundColor: COLORS.searchBackground }}
          >
            <h2 className="text-xl font-bold mb-5">Change Password</h2>
            <div className="mb-4">
              <label className="text-white font-semibold block mb-2">
                Current Password
              </label>
              <input
                type="password"
                placeholder="Enter current password"
                className="custom-input w-full"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={loading}
              />
              <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}>
                Required to change email or password
              </p>
            </div>
            <div className="mb-4">
              <label className="text-white font-semibold block mb-2">
                New Password
              </label>
              <input
                type="password"
                placeholder="Enter new password (leave blank to keep current)"
                className="custom-input w-full"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            {newPassword && (
              <div className="mb-4">
                <label className="text-white font-semibold block mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  className="custom-input w-full"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
            )}
          </div>
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 text-white font-bold py-3 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
              style={{
                backgroundColor: COLORS.primaryPurple,
                fontSize: '16px'
              }}
            >
              {loading && (
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={loading}
              className="px-8 py-3 rounded-xl font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
              style={{
                backgroundColor: COLORS.searchBackground,
                color: COLORS.textWhite,
                fontSize: '16px'
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
