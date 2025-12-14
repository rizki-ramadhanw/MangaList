import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../database/firebase";
import "../test.css";

const COLORS = {
    inputBackground: '#2A2438',
    primaryPurple: '#8B3DFF',
    textWhite: '#FFFFFF',
    borderColor: '#5F5F5F',
};

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            navigate("/");
        } catch (error) {
            console.error('Login error:', error);
            setError("Login failed. Please check your email and password.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full min-h-screen flex justify-center items-center login-bg px-4 py-8">
            <style>
                {`
                    .login-input::placeholder {
                        color: #888 !important;
                        opacity: 1;
                    }
                    .login-input:focus {
                        background-color: ${COLORS.inputBackground} !important;
                        color: ${COLORS.textWhite} !important;
                        border-color: ${COLORS.primaryPurple} !important;
                        box-shadow: 0 0 0 0.25rem rgba(139, 61, 255, 0.25) !important;
                        outline: none;
                    }
                `}
            </style>
            <div className="w-full max-w-md p-4 sm:p-6 py-8 login-card">
                <h1 className="text-center mb-2 font-extrabold text-3xl sm:text-4xl">Welcome Back!</h1>
                <p className="text-center mb-4 text-sm sm:text-base text-secondary-custom">
                    Please enter your details to sign in.
                </p>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="block mb-2">Email</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="form-control login-input w-full"
                            disabled={loading}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block mb-2">Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="form-control login-input w-full"
                            disabled={loading}
                            required
                        />
                    </div>
                    <button 
                        type="submit" 
                        className="w-full btn-custom flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                        disabled={loading}
                    >
                        {loading && (
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        )}
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>
                    <p className="text-center mt-3">
                        Don't have an account?
                        <Link to="/signup" className="ms-1 font-semibold text-purple">
                            Sign up here
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;
