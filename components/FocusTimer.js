'use client';
import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';

export default function FocusTimer({ subjects, onFinish }) {
    const [seconds, setSeconds] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState('work'); // 'work' or 'break'
    const [selectedSubject, setSelectedSubject] = useState('');

    useEffect(() => {
        let interval = null;
        if (isActive && seconds > 0) {
            interval = setInterval(() => {
                setSeconds(prev => prev - 1);
            }, 1000);
        } else if (seconds === 0) {
            clearInterval(interval);
            handleFinish();
        }
        return () => clearInterval(interval);
    }, [isActive, seconds]);

    const handleFinish = async () => {
        setIsActive(false);
        if (mode === 'work' && selectedSubject) {
            // Enregistrer le temps passé (0.41h pour 25min)
            await fetch('/api/progress', {
                method: 'POST',
                body: JSON.stringify({ subject_id: selectedSubject, hours_spent: 0.41 }),
                headers: { 'Content-Type': 'application/json' }
            });
            if (onFinish) onFinish();
        }
        setMode(mode === 'work' ? 'break' : 'work');
        setSeconds(mode === 'work' ? 5 * 60 : 25 * 60);
    };

    const toggle = () => setIsActive(!isActive);
    const reset = () => {
        setIsActive(false);
        setSeconds(mode === 'work' ? 25 * 60 : 5 * 60);
    };

    const formatTime = (s) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="glass-card" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <Timer size={20} color="var(--primary)" />
                <h3 style={{ margin: 0 }}>Mode Focus (Pomodoro)</h3>
            </div>

            <div style={{ fontSize: '3.5rem', fontWeight: 'bold', margin: '1rem 0', fontFamily: 'monospace' }}>
                {formatTime(seconds)}
            </div>

            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.8rem' }}>
                {mode === 'work' ? 'Temps de Concentration' : 'Pause Méritée'}
            </p>

            <div className="input-group" style={{ maxWidth: '200px', margin: '0 auto 1.5rem' }}>
                <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    disabled={isActive}
                >
                    <option value="">Sujet d'étude...</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button
                    onClick={toggle}
                    className="btn"
                    style={{ background: isActive ? 'rgba(239, 68, 68, 0.2)' : 'var(--primary)', color: isActive ? '#ef4444' : 'white', borderRadius: '50%', width: '3.5rem', height: '3.5rem', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    {isActive ? <Pause /> : <Play style={{ marginLeft: '4px' }} />}
                </button>
                <button
                    onClick={reset}
                    className="btn"
                    style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '50%', width: '3.5rem', height: '3.5rem', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    <RotateCcw size={20} />
                </button>
            </div>
        </div>
    );
}
