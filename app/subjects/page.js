'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, GraduationCap } from 'lucide-react';
import Link from 'next/link';

export default function SubjectsPage() {
    const [subjects, setSubjects] = useState([]);
    const [name, setName] = useState('');
    const [coefficient, setCoefficient] = useState(1);

    useEffect(() => {
        fetchSubjects();
    }, []);

    const fetchSubjects = async () => {
        const res = await fetch('/api/subjects');
        const data = await res.json();
        setSubjects(Array.isArray(data) ? data : []);
    };

    const addSubject = async (e) => {
        e.preventDefault();
        if (!name) return;
        await fetch('/api/subjects', {
            method: 'POST',
            body: JSON.stringify({ name, coefficient: parseFloat(coefficient) }),
            headers: { 'Content-Type': 'application/json' }
        });
        setName('');
        setCoefficient(1);
        fetchSubjects();
    };

    const deleteSubject = async (id) => {
        if (!confirm('Voulez-vous vraiment supprimer cette matière ?')) return;
        await fetch(`/api/subjects/${id}`, { method: 'DELETE' });
        fetchSubjects();
    };

    return (
        <main className="container">
            <nav>
                <Link href="/">Dashboard</Link>
                <Link href="/subjects" className="active">Matières</Link>
                <Link href="/tasks">Planning</Link>
            </nav>

            <h1>Gestion des Matières</h1>

            <div className="glass-card" style={{ maxWidth: '500px', marginBottom: '3rem' }}>
                <h3>Nouvelle Matière</h3>
                <form onSubmit={addSubject} style={{ marginTop: '1.5rem' }}>
                    <div className="input-group">
                        <label>Nom de la matière</label>
                        <input
                            type="text"
                            placeholder="Ex: Architecture des Microservices"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="input-group">
                        <label>Coefficient</label>
                        <input
                            type="number"
                            step="0.5"
                            value={coefficient}
                            onChange={(e) => setCoefficient(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        <Plus size={18} style={{ marginRight: '0.5rem', marginBottom: '-3px' }} />
                        Ajouter la matière
                    </button>
                </form>
            </div>

            <div className="grid">
                {subjects.map(s => (
                    <div key={s.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
                                <GraduationCap size={20} />
                            </div>
                            <div>
                                <div style={{ fontWeight: 600 }}>{s.name}</div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Coef: {s.coefficient}</div>
                            </div>
                        </div>
                        <button
                            onClick={() => deleteSubject(s.id)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem' }}
                        >
                            <Trash2 size={20} />
                        </button>
                    </div>
                ))}
            </div>
        </main>
    );
}
