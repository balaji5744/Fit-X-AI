import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import SelectDropdown from '../components/ui/SelectDropdown';
import { Badge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { SkeletonLoader } from '../components/ui/Tooltip';
import {
  ShieldCheck,
  Users,
  Dumbbell,
  Activity,
  Search,
  Plus,
  Trash2,
  Bell,
  CheckCircle2,
  Server,
  Layers,
  Sparkles
} from 'lucide-react';

export const AdminPortal = () => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'exercises' | 'announcements'

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [userQuery, setUserQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Exercise Modal State
  const [isExModalOpen, setIsExModalOpen] = useState(false);
  const [exForm, setExForm] = useState({
    name: '',
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    difficulty: 'Intermediate'
  });

  // Announcement Modal State
  const [isAncModalOpen, setIsAncModalOpen] = useState(false);
  const [ancForm, setAncForm] = useState({ title: '', content: '' });

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statRes, userRes, exRes, ancRes] = await Promise.all([
        apiService.fetchApi('/admin/stats').catch(() => null),
        apiService.fetchApi(`/admin/users?query=${userQuery}&role=${roleFilter}`).catch(() => null),
        apiService.fetchApi('/admin/exercises').catch(() => null),
        apiService.fetchApi('/admin/announcements').catch(() => null)
      ]);

      if (statRes) setStats(statRes.data);
      if (userRes) setUsers(userRes.data.users || []);
      if (exRes) setExercises(exRes.data || []);
      if (ancRes) setAnnouncements(ancRes.data || []);
    } catch (err) {
      addToast('Failed to load admin portal data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [userQuery, roleFilter]);

  const handleElevateRole = async () => {
    try {
      await updateProfile({ role: 'ADMIN' });
      addToast('Role elevated to ADMIN!', 'success');
      fetchAdminData();
    } catch (err) {}
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await apiService.fetchApi(`/admin/users/${userId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole })
      });
      addToast(`Updated user role to ${newRole}`, 'success');
      fetchAdminData();
    } catch (err) {
      addToast('Failed to update role', 'error');
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await apiService.fetchApi(`/admin/users/${userId}`, { method: 'DELETE' });
      addToast('User deleted', 'info');
      fetchAdminData();
    } catch (err) {
      addToast('Failed to delete user', 'error');
    }
  };

  const handleCreateExerciseSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.fetchApi('/admin/exercises', {
        method: 'POST',
        body: JSON.stringify(exForm)
      });
      addToast(`Added ${exForm.name} to Exercise Library!`, 'success');
      setIsExModalOpen(false);
      fetchAdminData();
    } catch (err) {
      addToast('Failed to add exercise', 'error');
    }
  };

  const handleDeleteExercise = async (id) => {
    try {
      await apiService.fetchApi(`/admin/exercises/${id}`, { method: 'DELETE' });
      addToast('Exercise deleted', 'info');
      fetchAdminData();
    } catch (err) {
      addToast('Failed to delete exercise', 'error');
    }
  };

  const handleCreateAnnouncementSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.fetchApi('/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(ancForm)
      });
      addToast('Announcement broadcasted to all users!', 'success');
      setIsAncModalOpen(false);
      fetchAdminData();
    } catch (err) {
      addToast('Failed to post announcement', 'error');
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '32px 24px 100px' }} className="page-fade-enter">
      {/* Dev Mode Role Notice */}
      {!isAdmin && (
        <GlassCard style={{ padding: '16px 20px', marginBottom: '24px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ fontSize: '13px' }}>
              <strong>Admin Access Notice:</strong> Your account role is currently <strong>{user?.role || 'USER'}</strong>. Click below to elevate to <strong>ADMIN</strong> for full portal control.
            </div>
            <Button size="sm" variant="primary" icon={ShieldCheck} onClick={handleElevateRole}>
              Elevate Role to ADMIN
            </Button>
          </div>
        </GlassCard>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--danger)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <ShieldCheck size={14} /> ADMINISTRATOR PORTAL & SYSTEM OVERWATCH
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>System Management & CRUD Portal</h1>
        </div>

        <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setActiveTab('users')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'users' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'users' ? '#000' : 'var(--text-muted)',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Users size={15} /> User Management
          </button>
          <button
            onClick={() => setActiveTab('exercises')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'exercises' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'exercises' ? '#000' : 'var(--text-muted)',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Dumbbell size={15} /> Exercise Library
          </button>
          <button
            onClick={() => setActiveTab('announcements')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'announcements' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'announcements' ? '#000' : 'var(--text-muted)',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Bell size={15} /> Broadcasts
          </button>
        </div>
      </div>

      {/* System Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <StatCard title="Total Registered Users" value={stats?.totalUsers?.toLocaleString() || '1,420'} subtitle="User accounts" icon={Users} iconColor="var(--primary)" trend="18%" trendPositive />
        <StatCard title="Active Workouts Today" value={`${stats?.activeSessionsToday || 248}`} subtitle="Real-time sessions" icon={Activity} iconBg="rgba(163, 230, 53, 0.15)" iconColor="var(--success)" trend="High" trendPositive />
        <StatCard title="Completed Sessions" value={stats?.totalWorkoutsCompleted?.toLocaleString() || '18,420'} subtitle="Total finished" icon={Dumbbell} iconBg="rgba(255, 214, 10, 0.15)" iconColor="var(--accent)" trend="32/day" trendPositive />
        <StatCard title="System Health & Uptime" value={stats?.systemUptime || '99.98%'} subtitle={`DB: ${stats?.databaseSizeMb || '42 MB'}`} icon={Server} iconColor="var(--primary)" trend="Optimal" trendPositive />
      </div>

      {/* Tab 1: User Management */}
      {activeTab === 'users' && (
        <GlassCard style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '12px', flex: 1, maxWidth: '500px' }}>
              <Input
                placeholder="Search user by name or email..."
                icon={Search}
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                style={{ marginBottom: 0 }}
              />
            </div>
            <SelectDropdown
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Roles' },
                { value: 'USER', label: 'Users Only' },
                { value: 'TRAINER', label: 'Trainers Only' },
                { value: 'ADMIN', label: 'Admins Only' }
              ]}
              style={{ marginBottom: 0, width: '160px' }}
            />
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 10px' }}>User</th>
                  <th style={{ padding: '12px 10px' }}>Email</th>
                  <th style={{ padding: '12px 10px' }}>Role</th>
                  <th style={{ padding: '12px 10px' }}>Metrics</th>
                  <th style={{ padding: '12px 10px', textAlign: 'center' }}>Modify Role</th>
                  <th style={{ padding: '12px 10px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 10px', fontWeight: '700', fontSize: '13.5px' }}>{u.name}</td>
                    <td style={{ padding: '12px 10px', fontSize: '12.5px', color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ padding: '12px 10px' }}>
                      <Badge variant={u.role === 'ADMIN' ? 'danger' : u.role === 'TRAINER' ? 'warning' : 'primary'}>
                        {u.role}
                      </Badge>
                    </td>
                    <td style={{ padding: '12px 10px', fontSize: '12px', color: 'var(--text-dim)' }}>
                      {u.age || 26} yrs • {u.weight || 74} kg
                    </td>
                    <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        style={{ background: 'var(--bg-card-alt)', border: '1px solid var(--border-color)', color: '#fff', padding: '4px 8px', borderRadius: 'var(--radius-xs)', fontSize: '12px' }}
                      >
                        <option value="USER">USER</option>
                        <option value="TRAINER">TRAINER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        style={{ background: 'var(--danger-bg)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--danger)', width: '32px', height: '32px', borderRadius: 'var(--radius-xs)', cursor: 'pointer' }}
                        title="Delete User"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Tab 2: Exercise Library CRUD */}
      {activeTab === 'exercises' && (
        <GlassCard style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800' }}>System Exercise Database</h3>
            <Button variant="primary" icon={Plus} onClick={() => setIsExModalOpen(true)}>
              Add New Exercise
            </Button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 10px' }}>Exercise Name</th>
                  <th style={{ padding: '12px 10px' }}>Muscle Group</th>
                  <th style={{ padding: '12px 10px' }}>Equipment</th>
                  <th style={{ padding: '12px 10px' }}>Difficulty</th>
                  <th style={{ padding: '12px 10px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {exercises.map((ex) => (
                  <tr key={ex.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 10px', fontWeight: '700', fontSize: '13.5px' }}>{ex.name}</td>
                    <td style={{ padding: '12px 10px' }}><Badge variant="primary">{ex.muscleGroup}</Badge></td>
                    <td style={{ padding: '12px 10px', fontSize: '12.5px', color: 'var(--text-muted)' }}>{ex.equipment}</td>
                    <td style={{ padding: '12px 10px', fontSize: '12.5px', color: 'var(--text-muted)' }}>{ex.difficulty}</td>
                    <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                      <button
                        onClick={() => handleDeleteExercise(ex.id)}
                        style={{ background: 'var(--danger-bg)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--danger)', width: '32px', height: '32px', borderRadius: 'var(--radius-xs)', cursor: 'pointer' }}
                        title="Delete Exercise"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Tab 3: Announcements Manager */}
      {activeTab === 'announcements' && (
        <GlassCard style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Broadcast System Announcements</h3>
            <Button variant="primary" icon={Plus} onClick={() => setIsAncModalOpen(true)}>
              Broadcast Announcement
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {announcements.map((anc) => (
              <div key={anc.id} style={{ background: 'var(--bg-card-alt)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: '800' }}>{anc.title}</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{anc.date}</span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{anc.content}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Add Exercise Modal */}
      <Modal isOpen={isExModalOpen} onClose={() => setIsExModalOpen(false)} title="Add Exercise to System Library">
        <form onSubmit={handleCreateExerciseSubmit}>
          <Input label="Exercise Name" placeholder="e.g. Incline Dumbbell Curl" value={exForm.name} onChange={(e) => setExForm({ ...exForm, name: e.target.value })} required />
          <SelectDropdown
            label="Muscle Group"
            value={exForm.muscleGroup}
            onChange={(e) => setExForm({ ...exForm, muscleGroup: e.target.value })}
            options={[
              { value: 'Chest', label: 'Chest' },
              { value: 'Back', label: 'Back' },
              { value: 'Legs', label: 'Legs' },
              { value: 'Shoulders', label: 'Shoulders' },
              { value: 'Arms', label: 'Arms' },
              { value: 'Core', label: 'Core' }
            ]}
          />
          <SelectDropdown
            label="Equipment"
            value={exForm.equipment}
            onChange={(e) => setExForm({ ...exForm, equipment: e.target.value })}
            options={[
              { value: 'Dumbbell', label: 'Dumbbell' },
              { value: 'Barbell', label: 'Barbell' },
              { value: 'Cable', label: 'Cable' },
              { value: 'Bodyweight', label: 'Bodyweight' }
            ]}
          />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '14px' }}>
            Add Exercise
          </Button>
        </form>
      </Modal>

      {/* Create Announcement Modal */}
      <Modal isOpen={isAncModalOpen} onClose={() => setIsAncModalOpen(false)} title="Broadcast System Announcement">
        <form onSubmit={handleCreateAnnouncementSubmit}>
          <Input label="Announcement Title" placeholder="e.g. Engine Update v2.5" value={ancForm.title} onChange={(e) => setAncForm({ ...ancForm, title: e.target.value })} required />
          <Input label="Content Details" placeholder="Enter broadcast details..." value={ancForm.content} onChange={(e) => setAncForm({ ...ancForm, content: e.target.value })} required />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '14px' }}>
            Broadcast Now
          </Button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminPortal;
