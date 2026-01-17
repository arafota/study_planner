import { getSupabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
    const supabase = getSupabase();
    try {
        const { searchParams } = new URL(request.url);
        const period = searchParams.get('period');

        if (period === 'week') {
            const { data, error } = await supabase
                .from('progress')
                .select('date, hours_spent')
                .gte('date', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

            if (error) throw error;

            // Aggrégation par date (Post-processing car Supabase simple ne supporte pas GROUP BY complexe en REST)
            const aggregated = data.reduce((acc, curr) => {
                acc[curr.date] = (acc[curr.date] || 0) + curr.hours_spent;
                return acc;
            }, {});

            const result = Object.entries(aggregated).map(([date, hours]) => ({ date, total_hours: hours }));
            return NextResponse.json(result);
        } else {
            const { data, error } = await supabase
                .from('subjects')
                .select(`
          name,
          coefficient,
          progress (hours_spent)
        `);

            if (error) throw error;

            const result = data.map(s => ({
                name: s.name,
                coefficient: s.coefficient,
                total_hours: s.progress?.reduce((acc, curr) => acc + curr.hours_spent, 0) || 0
            }));

            return NextResponse.json(result);
        }
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    const supabase = getSupabase();
    try {
        const { subject_id, hours_spent } = await request.json();
        const { data, error } = await supabase
            .from('progress')
            .insert([{ subject_id, hours_spent: parseFloat(hours_spent) }])
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ id: data.id });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
