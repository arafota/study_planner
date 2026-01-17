'use client';
import { useState, useEffect } from 'react';
import { Clock, BookOpen, BarChart3, Zap, TrendingUp, CalendarDays } from 'lucide-react';
import Link from 'next/link';
import FocusTimer from '@/components/FocusTimer';
import SmartRecommender from '@/components/SmartRecommender';

export default function Dashboard() {
  const [stats, setStats] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, weekRes, tasksRes, subjectsRes, actRes] = await Promise.all([
        fetch('/api/progress'),
        fetch('/api/progress?period=week'),
        fetch('/api/tasks'),
        fetch('/api/subjects'),
        fetch(`/api/activities?date=${new Date().toISOString().split('T')[0]}`)
      ]);
      const [statsData, weekData, tasksData, subjectsData, actData] = await Promise.all([
        statsRes.json(),
        weekRes.json(),
        tasksRes.json(),
        subjectsRes.json(),
        actRes.json()
      ]);
      setStats(Array.isArray(statsData) ? statsData : []);
      setWeeklyStats(Array.isArray(weekData) ? weekData : []);
      setTasks(Array.isArray(tasksData) ? tasksData : []);
      setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
      setActivities(Array.isArray(actData) ? actData : []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const highPriorityTasks = [...pendingTasks].sort((a, b) => b.priority_score - a.priority_score).slice(0, 3);

  const activityHours = activities.reduce((acc, curr) => {
    const [h1, m1] = curr.start_time.split(':').map(Number);
    const [h2, m2] = curr.end_time.split(':').map(Number);
    const diff = (h2 * 60 + m2) - (h1 * 60 + m1);
    acc[curr.type] = (acc[curr.type] || 0) + diff / 60;
    return acc;
  }, {});

  if (loading) {
    return <div className="container" style={{ textAlign: 'center', paddingTop: '10rem' }}>Chargement...</div>;
  }

  return (
    <main className="container">
      <nav>
        <Link href="/" className="active">Dashboard</Link>
        <Link href="/daily">Journalier</Link>
        <Link href="/subjects">Matières</Link>
        <Link href="/tasks">Planning Études</Link>
      </nav>

      <div className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1>Smart Daily Planner</h1>
          <p className="subtitle">L'équilibre parfait entre performance et bien-être.</p>
        </div>
        <div style={{ marginBottom: '2.5rem', padding: '0.5rem 1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '0.5rem', color: 'var(--primary)', fontWeight: 600, border: '1px solid rgba(99, 102, 241, 0.2)' }}>
          {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
        <div>
          <div className="grid" style={{ marginTop: 0 }}>
            <div className="glass-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Clock color="#6366f1" size={18} />
                <h4 style={{ margin: 0 }}>Temps Étude</h4>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.reduce((acc, curr) => acc + (curr.total_hours || 0), 0).toFixed(1)}h</div>
            </div>
            <div className="glass-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <TrendingUp color="#22c55e" size={18} />
                <h4 style={{ margin: 0 }}>Productivité</h4>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{((pendingTasks.length / (tasks.length || 1)) * 100).toFixed(0)}% rest.</div>
            </div>
          </div>

          <SmartRecommender activities={activities} tasks={tasks} />

          <div className="glass-card" style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <Zap color="#eab308" fill="#eab308" size={20} />
              <h3 style={{ margin: 0 }}>Priorités du Moment</h3>
            </div>
            {highPriorityTasks.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>Toutes les tâches urgentes sont terminées ! ✨</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {highPriorityTasks.map(task => (
                  <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', border: '1px solid var(--glass-border)' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{task.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{task.subject_name} • Imp. {(task.priority_score || 0).toFixed(1)}</div>
                    </div>
                    <Link href="/tasks" className="btn" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem', background: 'var(--glass)' }}>Détails</Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <FocusTimer subjects={subjects} onFinish={fetchData} />
      </div>

      <div style={{ marginTop: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>Équilibre & Tendances</h2>
          <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <CalendarDays size={18} />
            <span>7 derniers jours</span>
          </div>
        </div>
        <div className="grid">
          <div className="glass-card">
            <h4 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Aujourd'hui</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {['travail', 'sport', 'pause', 'personnel'].map(type => (
                <div key={type}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.875rem' }}>
                    <span style={{ textTransform: 'capitalize' }}>{type}</span>
                    <span>{(activityHours[type] || 0).toFixed(1)}h</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(((activityHours[type] || 0) / 8) * 100, 100)}%`,
                      background: type === 'travail' ? '#6366f1' : type === 'sport' ? '#22c55e' : type === 'pause' ? '#eab308' : '#ec4899',
                      borderRadius: '3px',
                      transition: 'width 1s ease'
                    }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card">
            <h4 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Performance Hebdomadaire</h4>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '140px', padding: '0 1rem' }}>
              {weeklyStats.length === 0 ? (
                <p style={{ width: '100%', textAlign: 'center', color: 'var(--text-muted)' }}>Pas assez de données pour le graphique.</p>
              ) : (
                weeklyStats.map(d => (
                  <div key={d.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                    <div
                      style={{
                        width: '20px',
                        height: `${Math.min(d.total_hours * 20, 120)}px`,
                        background: 'var(--primary)',
                        borderRadius: '4px 4px 0 0',
                        opacity: 0.8,
                        position: 'relative',
                        transition: 'height 1s ease-out'
                      }}
                      title={`${d.total_hours}h`}
                    ></div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      {new Date(d.date).toLocaleDateString('fr-FR', { weekday: 'short' })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
