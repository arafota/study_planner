'use client';
import { useState, useEffect } from 'react';
import { Plus, CheckCircle, Circle, Clock, Timer, Calendar, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [formData, setFormData] = useState({
        subject_id: '',
        title: '',
        deadline: '',
        estimated_time: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const [tRes, sRes] = await Promise.all([
            fetch('/api/tasks'),
            fetch('/api/subjects')
        ]);
        const [tData, sData] = await Promise.all([tRes.json(), sRes.json()]);
        setTasks(Array.isArray(tData) ? tData : []);
        setSubjects(Array.isArray(sData) ? sData : []);
    };

    const addTask = async (e) => {
        e.preventDefault();
        if (!formData.subject_id || !formData.title) return;
        await fetch('/api/tasks', {
            method: 'POST',
            body: JSON.stringify(formData),
            headers: { 'Content-Type': 'application/json' }
        });
        setFormData({ subject_id: '', title: '', deadline: '', estimated_time: '' });
        fetchData();
    };

    const toggleTask = async (id, currentStatus) => {
        const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
        await fetch(`/api/tasks/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: newStatus }),
            headers: { 'Content-Type': 'application/json' }
        });

        // Si on termine une tâche, on enregistre automatiquement le temps dans la progression (facultatif mais cool)
        if (newStatus === 'completed') {
            const task = tasks.find(t => t.id === id);
            if (task.estimated_time) {
                await fetch('/api/progress', {
                    method: 'POST',
                    body: JSON.stringify({ subject_id: task.subject_id, hours_spent: task.estimated_time }),
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }

        fetchData();
    };

    const deleteTask = async (id) => {
        if (!confirm('Supprimer cette tâche ?')) return;
        await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        fetchData();
    };

    return (
        <main className="container">
            <nav>
                <Link href="/">Dashboard</Link>
                <Link href="/subjects">Matières</Link>
                <Link href="/tasks" className="active">Planning</Link>
            </nav>

            <h1>Planning de Révision</h1>

            <div className="grid">
                <div className="glass-card" style={{ height: 'fit-content' }}>
                    <h3>Nouvelle Tâche</h3>
                    <form onSubmit={addTask} style={{ marginTop: '1.5rem' }}>
                        <div className="input-group">
                            <label>Matière</label>
                            <select
                                value={formData.subject_id}
                                onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                            >
                                <option value="">Sélectionner...</option>
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div className="input-group">
                            <label>Titre de la tâche</label>
                            <input
                                type="text"
                                placeholder="Ex: Réviser Chapitre 1"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                        <div className="input-group">
                            <label>Date limite</label>
                            <input
                                type="date"
                                value={formData.deadline}
                                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                            />
                        </div>
                        <div className="input-group">
                            <label>Temps estimé (heures)</label>
                            <input
                                type="number"
                                value={formData.estimated_time}
                                onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            Ajouter au planning
                        </button>
                    </form>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                    <h3>Liste des Tâches</h3>
                    <div style={{ marginTop: '1.5rem' }}>
                        {tasks.map(t => (
                            <div key={t.id} className="glass-card" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <button
                                        onClick={() => toggleTask(t.id, t.status)}
                                        style={{ background: 'none', border: 'none', color: t.status === 'completed' ? '#22c55e' : 'var(--text-muted)', cursor: 'pointer' }}
                                    >
                                        {t.status === 'completed' ? <CheckCircle size={24} /> : <Circle size={24} />}
                                    </button>
                                    <div>
                                        <div style={{ fontWeight: 600, textDecoration: t.status === 'completed' ? 'line-through' : 'none', color: t.status === 'completed' ? 'var(--text-muted)' : 'inherit' }}>
                                            {t.title}
                                        </div>
                                        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem' }}>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <GraduationCap size={12} /> {t.subject_name}
                                            </span>
                                            {t.deadline && (
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Calendar size={12} /> {t.deadline}
                                                </span>
                                            )}
                                            {t.estimated_time && (
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Timer size={12} /> {t.estimated_time}h
                                                </span>
                                            )}
                                            {t.priority_score > 0 && (
                                                <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 'bold' }}>
                                                    Imp: {t.priority_score.toFixed(1)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <span className={`status-badge status-${t.status}`}>
                                        {t.status === 'completed' ? 'Terminé' : 'En attente'}
                                    </span>
                                    <button
                                        onClick={() => deleteTask(t.id)}
                                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', marginLeft: '1rem' }}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </main>
    );
}

function GraduationCap({ size, ...props }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
    );
}
