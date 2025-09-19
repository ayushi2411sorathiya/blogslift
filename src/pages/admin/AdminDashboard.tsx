
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, BookOpen, Users, DollarSign } from 'lucide-react';

const AdminDashboard = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card rounded-lg p-6 shadow">
          <h2 className="text-2xl font-semibold">Blogs</h2>
          <p className="text-4xl font-bold mt-2">0</p>
        </div>
        <div className="bg-card rounded-lg p-6 shadow">
          <h2 className="text-2xl font-semibold">Users</h2>
          <p className="text-4xl font-bold mt-2">0</p>
        </div>
        <div className="bg-card rounded-lg p-6 shadow">
          <h2 className="text-2xl font-semibold">E-Books</h2>
          <p className="text-4xl font-bold mt-2">0</p>
        </div>
        <div className="bg-card rounded-lg p-6 shadow">
          <h2 className="text-2xl font-semibold">Revenue</h2>
          <p className="text-4xl font-bold mt-2">$0</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
