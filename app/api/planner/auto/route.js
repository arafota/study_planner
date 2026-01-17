import { getSupabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
    const supabase = getSupabase();
    try {
        const { date } = await request.json();

        // 1. Récupérer les tâches prioritaires non terminées
        const { data: tasks, error: tError } = await supabase
            .from('tasks')
            .select('*, subjects(name)')
            .eq('status', 'pending')
            .order('priority_score', { ascending: false })
            .limit(1);

        if (tError) throw tError;
        const task = tasks?.[0];

        if (!task) {
            return NextResponse.json({ message: "Aucune tâche à planifier !" });
        }

        // 2. Récupérer les activités du jour
        const { data: activities, error: aError } = await supabase
            .from('activities')
            .select('start_time, end_time')
            .eq('date', date)
            .order('start_time', { ascending: true });

        if (aError) throw aError;

        let suggestedStart = "09:00";
        let suggestedEnd = "11:00";

        const timeToMin = (t) => {
            const [h, m] = t.split(':').map(Number);
            return h * 60 + m;
        };

        const minToTime = (m) => {
            const h = Math.floor(m / 60);
            const mm = m % 60;
            return `${h.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`;
        };

        let found = false;
        let currentMin = timeToMin("09:00");
        const endLimit = timeToMin("21:00");
        const sessionDuration = 120; // 2h

        while (currentMin + sessionDuration <= endLimit) {
            const start = currentMin;
            const end = currentMin + sessionDuration;

            const conflict = activities.some(act => {
                const actStart = timeToMin(act.start_time);
                const actEnd = timeToMin(act.end_time);
                return (start < actEnd && end > actStart);
            });

            if (!conflict) {
                suggestedStart = minToTime(start);
                suggestedEnd = minToTime(end);
                found = true;
                break;
            }
            currentMin += 30;
        }

        if (!found) {
            return NextResponse.json({ error: "Aucun créneau libre de 2h trouvé aujourd'hui." }, { status: 404 });
        }

        // 3. Créer l'activité
        const { data: newAct, error: iError } = await supabase
            .from('activities')
            .insert([{
                title: `Révision : ${task.title}`,
                date,
                start_time: suggestedStart,
                end_time: suggestedEnd,
                type: 'travail',
                subject_id: task.subject_id
            }])
            .select()
            .single();

        if (iError) throw iError;

        return NextResponse.json({
            success: true,
            message: `Planifié : ${task.title} de ${suggestedStart} à ${suggestedEnd}`,
            activityId: newAct.id
        });

    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
