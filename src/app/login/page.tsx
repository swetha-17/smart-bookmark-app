'use client'

import { createClient } from '@/lib/supabaseClient'
import { useState } from 'react'

export default function LoginPage() {
    const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login')
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    const handleGoogleAuth = async () => {
        setLoading(true)
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${location.origin}/auth/callback`,
            },
        })
        setLoading(false)
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 px-4">
            <div className="w-full max-w-md">
                {/* Logo / Brand */}
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 shadow-lg mb-4">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Smart Bookmarks</h1>
                    <p className="text-sm text-gray-500 mt-1">Save and organize your favorite links</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-100">
                        <button
                            onClick={() => setActiveTab('login')}
                            className={`flex-1 py-4 text-sm font-semibold transition-colors ${activeTab === 'login'
                                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Log In
                        </button>
                        <button
                            onClick={() => setActiveTab('signup')}
                            className={`flex-1 py-4 text-sm font-semibold transition-colors ${activeTab === 'signup'
                                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                        {activeTab === 'login' ? (
                            <div className="space-y-6">
                                <div className="text-center">
                                    <h2 className="text-xl font-bold text-gray-900">Welcome back</h2>
                                    <p className="text-sm text-gray-500 mt-1">Sign in to access your bookmarks</p>
                                </div>
                                <button
                                    onClick={handleGoogleAuth}
                                    disabled={loading}
                                    className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm disabled:opacity-60"
                                >
                                    <GoogleIcon />
                                    {loading ? 'Connecting...' : 'Continue with Google'}
                                </button>
                                <p className="text-center text-xs text-gray-400">
                                    Don&apos;t have an account?{' '}
                                    <button onClick={() => setActiveTab('signup')} className="text-indigo-600 hover:underline font-medium">
                                        Sign up
                                    </button>
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="text-center">
                                    <h2 className="text-xl font-bold text-gray-900">Create an account</h2>
                                    <p className="text-sm text-gray-500 mt-1">Start saving your bookmarks today</p>
                                </div>
                                <div className="bg-indigo-50 rounded-xl p-4 text-sm text-indigo-700 text-center">
                                    ✨ Free forever. No credit card required.
                                </div>
                                <button
                                    onClick={handleGoogleAuth}
                                    disabled={loading}
                                    className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-indigo-600 rounded-xl text-sm font-semibold text-white hover:bg-indigo-700 transition-all shadow-md disabled:opacity-60"
                                >
                                    <GoogleIcon white />
                                    {loading ? 'Connecting...' : 'Sign up with Google'}
                                </button>
                                <p className="text-center text-xs text-gray-400">
                                    Already have an account?{' '}
                                    <button onClick={() => setActiveTab('login')} className="text-indigo-600 hover:underline font-medium">
                                        Log in
                                    </button>
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <p className="text-center text-xs text-gray-400 mt-6">
                    By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
            </div>
        </div>
    )
}

function GoogleIcon({ white = false }: { white?: boolean }) {
    return (
        <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
                fill={white ? '#ffffff' : '#4285F4'}
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
                fill={white ? '#ffffff' : '#34A853'}
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
                fill={white ? '#ffffff' : '#FBBC05'}
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
                fill={white ? '#ffffff' : '#EA4335'}
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
        </svg>
    )
}
