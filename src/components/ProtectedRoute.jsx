import React from 'react';
import { useAuth } from '@/lib/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="text-center p-8 bg-white rounded-2xl shadow border border-slate-100 max-w-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Access Denied</h2>
          <p className="text-slate-500 mb-4">Please log in to access this page.</p>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="text-center p-8 bg-white rounded-2xl shadow border border-slate-100 max-w-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Unauthorized</h2>
          <p className="text-slate-500 mb-4">You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return children;
}
