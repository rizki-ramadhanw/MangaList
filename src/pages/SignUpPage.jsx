import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../database/firebase.js';

const COLORS = {
    backgroundDark: '#1A1021',
    inputBackground: '#2A2438',
    primaryPurple: '#8B3DFF',
    textWhite: '#FFFFFF',
    textSecondary: '#C7C7C7',
    borderColor: '#5F5F5F',
    dangerRed: '#DC3545',
};

function SignupPage() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSignUp = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            setLoading(false);
            return;
        }

        if (!username.trim()) {
            setError('Username is required.');
            setLoading(false);
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            await updateProfile(user, {
                displayName: username.trim()
            });

            alert('Account successfully created! You are now logged in.');
            navigate('/');
        } catch (err) {
            console.error(err);
            setError(err.message.replace('Firebase: ', ''));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="w-full flex justify-center items-center px-4 py-8"
            style={{ minHeight: '100vh', backgroundColor: COLORS.backgroundDark }}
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

            <div className="w-full max-w-md px-4 sm:px-5 py-8">

                <h1 className="text-white mb-2 text-center font-extrabold text-3xl sm:text-4xl">
                    Welcome! Create Your Account
                </h1>
                <p className="text-center mb-5 text-sm sm:text-base" style={{ color: COLORS.textSecondary }}>
                    Start tracking and discovering your favorite manga.
                </p>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSignUp}>
                    <div className="mb-4">
                        <label className="text-white font-semibold block mb-2">
                            Username
                        </label>
                        <input
                            type="text"
                            placeholder="Choose a username"
                            className="custom-input w-full"
                            onChange={(e) => setUsername(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="text-white font-semibold block mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            placeholder="Enter your email address"
                            className="custom-input w-full"
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="text-white font-semibold block mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            className="custom-input w-full"
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>
                    <div className="mb-5">
                        <label className="text-white font-semibold block mb-2">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            placeholder="Confirm your password"
                            className="custom-input w-full"
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full text-white font-bold py-3 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                        style={{
                            backgroundColor: COLORS.primaryPurple,
                            fontSize: '16px'
                        }}
                        disabled={loading}
                    >
                        {loading && (
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        )}
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>

                    <p className="text-center mt-3 text-white text-sm">
                        Already have an account?
                        <Link to="/login" className="font-semibold ml-1" style={{ color: COLORS.primaryPurple }}>
                            Log in here
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default SignupPage;