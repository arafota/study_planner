'use client';
import { Lightbulb, Info } from 'lucide-react';

export default function SmartRecommender({ activities, tasks }) {
    const getAdvice = () => {
        const studySessions = activities.filter(a => a.type === 'travail');
        const urgentTasks = tasks.filter(t => t.priority_score > 5 && t.status === 'pending');

        // 1. Détection de surcharge
        let totalStudyMin = 0;
        studySessions.forEach(s => {
            const [h1, m1] = s.start_time.split(':').map(Number);
            const [h2, m2] = s.end_time.split(':').map(Number);
            totalStudyMin += (h2 * 60 + m2) - (h1 * 60 + m1);
        });

        if (totalStudyMin > 300) { // +5h d'étude
            return {
                title: "Attention à la fatigue !",
                text: "Vous avez plus de 5h d'étude aujourd'hui. Pensez à intégrer une session de sport ou une pause plus longue pour rester productif.",
                level: 'warning'
            };
        }

        // 2. Tâche critique non planifiée
        if (urgentTasks.length > 0) {
            const plannedTitles = activities.map(a => a.title.toLowerCase());
            const unmanaged = urgentTasks.find(t => !plannedTitles.some(p => p.includes(t.title.toLowerCase())));
            if (unmanaged) {
                return {
                    title: "Action Prioritaire",
                    text: `La tâche "${unmanaged.title}" a un score d'importance élevé mais n'est pas encore dans votre agenda. Utilisez l'Auto-Planner !`,
                    level: 'critical'
                };
            }
        }

        // 3. Équilibre sport/repos
        const hasSport = activities.some(a => a.type === 'sport');
        if (!hasSport && totalStudyMin > 120) {
            return {
                title: "Équilibre Santé",
                text: "Une session de 20min de sport ou d'étirement améliorerait votre concentration pour la suite.",
                level: 'info'
            };
        }

        return {
            title: "Tout est sous contrôle",
            text: "Votre planning est équilibré. Continuez sur cette lancée et respectez vos sessions focus !",
            level: 'success'
        };
    };

    const advice = getAdvice();

    const colors = {
        warning: '#eab308',
        critical: '#ef4444',
        info: '#6366f1',
        success: '#22c55e'
    };

    return (
        <div className="glass-card" style={{ borderLeft: `4px solid ${colors[advice.level]}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <Lightbulb color={colors[advice.level]} size={20} />
                <h4 style={{ margin: 0 }}>Assistant Intelligent</h4>
            </div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{advice.title}</div>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {advice.text}
            </p>
        </div>
    );
}
