import { getSupabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    const supabase = getSupabase();
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select(`
        *,
        subjects (name)
      `);

        if (error) throw error;

        // Aplatir l'objet subjects pour rester compatible avec le frontend
        const tasks = data.map(task => ({
            ...task,
            subject_name: task.subjects?.name
        }));

        return NextResponse.json(tasks);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    const supabase = getSupabase();
    try {
        const { subject_id, title, deadline, estimated_time } = await request.json();

        // Récupérer le coefficient de la matière pour le score
        const { data: subject, error: sError } = await supabase
            .from('subjects')
            .select('coefficient')
            .eq('id', subject_id)
            .single();

        if (sError) throw sError;

        const coef = subject ? subject.coefficient : 1;
        const daysRemaining = deadline ? Math.max(0, (new Date(deadline) - (new Date())) / (1000 * 60 * 60 * 24)) : 30;
        const priority_score = (coef * estimated_time) / (daysRemaining + 0.1);

        const { data, error } = await supabase
            .from('tasks')
            .insert([{
                subject_id,
                title,
                deadline,
                estimated_time,
                priority_score
            }])
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json(data);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
