'use client';
import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';

export default function NotificationCenter({ activities }) {
    const [permission, setPermission] = useState('default');

    useEffect(() => {
        if ('Notification' in window) {
            setPermission(Notification.permission);
        }

        const interval = setInterval(() => {
            checkUpcoming();
        }, 60000); // Check every minute

        return () => clearInterval(interval);
    }, [activities]);

    const requestPermission = async () => {
        const result = await Notification.requestPermission();
        setPermission(result);
    };

    const checkUpcoming = () => {
        if (permission !== 'granted') return;

        const now = new Date();
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        const next = activities.find(a => {
            if (a.status === 'completed') return false;
            // Notify 5 minutes before
            const startMin = timeToMin(a.start_time);
            const nowMin = timeToMin(currentTime);
            return startMin - nowMin === 5;
        });

        if (next) {
            new Notification(`Prochaine activité : ${next.title}`, {
                body: `Début à ${next.start_time}. Préparez-vous !`,
                icon: '/favicon.ico'
            });
        }
    };

    const timeToMin = (t) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
    };

    if (permission === 'granted') return null;

    return (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 100 }}>
            <button
                onClick={requestPermission}
                className="btn"
                style={{ background: 'var(--primary)', padding: '0.75rem 1.25rem', borderRadius: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 10px 15px -3px rgba(99, 102, 241, 0.4)' }}
            >
                <Bell size={18} />
                Activer les notifications
            </button>
        </div>
    );
}
