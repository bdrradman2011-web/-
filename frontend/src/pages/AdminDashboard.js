import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Users, Sparkles, Crown } from 'lucide-react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminDashboard = () => {
  const { token } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [analyticsRes, usersRes] = await Promise.all([
        axios.get(`${API}/admin/analytics`, { headers }),
        axios.get(`${API}/admin/users`, { headers })
      ]);
      
      setAnalytics(analyticsRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      // Silent fail - admin dashboard will show empty data
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-[#050505]">
      <nav className="glass-surface border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Shield size={32} className="text-[#D4AF37]" />
            <span className="text-2xl font-light">Admin Dashboard</span>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-light mb-8">Analytics Overview</h1>
        
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <div className="card-luxury">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#D4AF37]/10">
                  <Users size={32} className="text-[#D4AF37]" />
                </div>
                <div>
                  <p className="text-2xl font-semibold">{analytics.total_users}</p>
                  <p className="text-sm text-[#A1A1AA]">Total Users</p>
                </div>
              </div>
            </div>

            <div className="card-luxury">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#22C55E]/10">
                  <Crown size={32} className="text-[#22C55E]" />
                </div>
                <div>
                  <p className="text-2xl font-semibold">{analytics.premium_users}</p>
                  <p className="text-sm text-[#A1A1AA]">Premium Users</p>
                </div>
              </div>
            </div>

            <div className="card-luxury">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#EAB308]/10">
                  <Users size={32} className="text-[#EAB308]" />
                </div>
                <div>
                  <p className="text-2xl font-semibold">{analytics.free_users}</p>
                  <p className="text-sm text-[#A1A1AA]">Free Users</p>
                </div>
              </div>
            </div>

            <div className="card-luxury">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#EF4444]/10">
                  <Sparkles size={32} className="text-[#EF4444]" />
                </div>
                <div>
                  <p className="text-2xl font-semibold">{analytics.total_analyses}</p>
                  <p className="text-sm text-[#A1A1AA]">Total Analyses</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <h2 className="text-2xl font-light mb-6">Recent Users</h2>
        <div className="card-luxury">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-start py-3 px-4 text-sm font-medium text-[#A1A1AA]">Email</th>
                <th className="text-start py-3 px-4 text-sm font-medium text-[#A1A1AA]">Name</th>
                <th className="text-start py-3 px-4 text-sm font-medium text-[#A1A1AA]">Subscription</th>
                <th className="text-start py-3 px-4 text-sm font-medium text-[#A1A1AA]">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-white/5">
                  <td className="py-3 px-4 text-sm">{user.email}</td>
                  <td className="py-3 px-4 text-sm">{user.full_name || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      user.subscription_type === 'premium' 
                        ? 'bg-[#D4AF37]/10 text-[#D4AF37]' 
                        : 'bg-[#71717A]/10 text-[#71717A]'
                    }`}>
                      {user.subscription_type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-[#A1A1AA]">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
