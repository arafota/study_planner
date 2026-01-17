'use client';
import { useState, useEffect } from 'react';
import NotificationCenter from '@/components/NotificationCenter';
import { Plus, Trash2, Clock, Calendar, AlertCircle, CheckCircle, Circle, Zap, Bell } from 'lucide-react';
import Link from 'next/link';

export default function DailyPage() {
    const [activities, setActivities] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        date: date,
        start_time: '08:00',
        end_time: '09:00',
        type: 'travail',
        subject_id: ''
    });

    useEffect(() => {
        fetchActivities();
        fetchSubjects();
    }, [date]);

    const fetchActivities = async () => {
        setLoading(true);
        const res = await fetch(`/api/activities?date=${date}`);
        const data = await res.json();
        setActivities(Array.isArray(data) ? data : []);
        setLoading(false);
    };

    const fetchSubjects = async () => {
        const res = await fetch('/api/subjects');
        const data = await res.json();
        setSubjects(Array.isArray(data) ? data : []);
    };

    const addActivity = async (e) => {
        e.preventDefault();
        setError('');

        const res = await fetch('/api/activities', {
            method: 'POST',
            body: JSON.stringify({ ...formData, date }),
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.error);
            return;
        }

        setFormData({
            title: '',
            date: date,
            start_time: '08:00',
            end_time: '09:00',
            type: 'travail',
            subject_id: ''
        });
        fetchActivities();
    };

    const deleteActivity = async (id) => {
        await fetch(`/api/activities/${id}`, { method: 'DELETE' });
        fetchActivities();
    };

    const toggleStatus = async (id, current) => {
        const next = current === 'pending' ? 'completed' : 'pending';
        await fetch(`/api/activities/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: next }),
            headers: { 'Content-Type': 'application/json' }
        });
        fetchActivities();
    };

    return (
        <main className="container">
            <nav>
                <Link href="/">Dashboard</Link>
                <Link href="/daily" className="active">Journalier</Link>
                <Link href="/subjects">Matières</Link>
                <Link href="/tasks">Planning Études</Link>
            </nav>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Planning Journalier</h1>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={{ width: 'auto' }}
                />
            </div>

            <div className="grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
                {/* Formulaire */}
                <div className="glass-card" style={{ height: 'fit-content' }}>
                    <h3>Nouvelle Activité</h3>
                    {error && (
                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '0.5rem', marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}
                    <form onSubmit={addActivity} style={{ marginTop: '1.5rem' }}>
                        <div className="input-group">
                            <label>Titre</label>
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div className="input-group">
                                <label>Début</label>
                                <input
                                    type="time"
                                    value={formData.start_time}
                                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                />
                            </div>
                            <div className="input-group">
                                <label>Fin</label>
                                <input
                                    type="time"
                                    value={formData.end_time}
                                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="input-group">
                            <label>Type d'activité</label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            >
                                <option value="travail">Travail / Révision</option>
                                <option value="sport">Sport</option>
                                <option value="pause">Pause</option>
                                <option value="personnel">Personnel</option>
                            </select>
                        </div>
                        {formData.type === 'travail' && (
                            <div className="input-group">
                                <label>Matière (optionnel)</label>
                                <select
                                    value={formData.subject_id}
                                    onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                                >
                                    <option value="">Aucune</option>
                                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        )}
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                            <Plus size={18} style={{ marginRight: '0.5rem', marginBottom: '-2px' }} />
                            Ajouter au planning
                        </button>
                    </form>
                </div>

                {/* Timeline */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>Timeline du {new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
                        <button
                            onClick={async () => {
                                const res = await fetch('/api/planner/auto', { method: 'POST', body: JSON.stringify({ date }) });
                                const data = await res.json();
                                if (data.success) fetchActivities();
                                else alert(data.error || data.message);
                            }}
                            className="btn"
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.2)' }}
                        >
                            <Zap size={14} fill="#22c55e" />
                            Auto-Planifier
                        </button>
                    </div>
                    <div style={{ marginTop: '1.5rem', position: 'relative', paddingLeft: '2rem', borderLeft: '2px solid var(--glass-border)' }}>
                        {loading ? <p>Chargement...</p> : activities.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)' }}>Aucune activité prévue pour aujourd'hui.</p>
                        ) : activities.map(act => (
                            <div key={act.id} className="glass-card" style={{ marginBottom: '1.5rem', position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '-2.6rem', top: '1.2rem', width: '1rem', height: '1rem', background: act.status === 'completed' ? '#22c55e' : 'var(--primary)', borderRadius: '50%', border: '4px solid #0f172a' }}></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <button
                                            onClick={() => toggleStatus(act.id, act.status)}
                                            style={{ background: 'none', border: 'none', color: act.status === 'completed' ? '#22c55e' : 'var(--text-muted)', cursor: 'pointer' }}
                                        >
                                            {act.status === 'completed' ? <CheckCircle size={22} /> : <Circle size={22} />}
                                        </button>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '1.1rem', textDecoration: act.status === 'completed' ? 'line-through' : 'none', color: act.status === 'completed' ? 'var(--text-muted)' : 'white' }}>
                                                {act.title}
                                            </div>
                                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Clock size={14} /> {act.start_time} - {act.end_time}
                                                </span>
                                                <span className={`status-badge type-${act.type}`} style={{ padding: '0 0.5rem', borderRadius: '4px', textTransform: 'capitalize' }}>
                                                    {act.type}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteActivity(act.id)}
                                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <NotificationCenter activities={activities} />
            <style jsx>{`
                .type-revision, .type-travail { background: rgba(99, 102, 241, 0.2); color: #818cf8; }
                .type-sport { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
                .type-pause { background: rgba(234, 179, 8, 0.2); color: #fbbf24; }
                .type-personnel { background: rgba(236, 72, 153, 0.2); color: #f472b6; }
            `}</style>
        </main>
    );
}
