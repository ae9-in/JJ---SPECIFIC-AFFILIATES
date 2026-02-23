import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface AuthGuardProps {
    children: React.ReactNode;
}

/**
 * Protects routes that require authentication
 * Redirects to /login if no session exists
 */
export const ProtectedRoute: React.FC<AuthGuardProps> = ({ children }) => {
    const { session, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#1A0303]">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border border-[#C5A059] border-t-transparent"></div>
                </div>
            </div>
        );
    }

    if (!session) {
        // Redirect to login, but save the intended location
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

/**
 * Protects routes that should ONLY be accessed by public users (like login/register)
 * Redirects to /dashboard if session exists
 */
export const PublicOnlyRoute: React.FC<AuthGuardProps> = ({ children }) => {
    const { session, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#1A0303]">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border border-[#C5A059] border-t-transparent"></div>
                </div>
            </div>
        );
    }

    if (session) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};
