import { getSupabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
    const supabase = getSupabase();
    try {
        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');

        let query = supabase.from('activities').select('*');

        if (date) {
            query = query.eq('date', date);
        }

        const { data, error } = await query.order('start_time', { ascending: true });

        if (error) throw error;
        return NextResponse.json(data);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    const supabase = getSupabase();
    try {
        const { title, date, start_time, end_time, type, subject_id } = await request.json();

        // 1. Vérification des chevauchements (Logique adaptée pour Supabase/PG)
        const { data: overlaps, error: oError } = await supabase
            .from('activities')
            .select('id')
            .eq('date', date)
            .or(`and(start_time.lte.${start_time},end_time.gt.${start_time}),and(start_time.lt.${end_time},end_time.gte.${end_time}),and(start_time.gte.${start_time},end_time.lte.${end_time})`);

        if (oError) throw oError;

        if (overlaps.length > 0) {
            return NextResponse.json({
                error: "Attention : Cette activité chevauche un créneau existant !",
                isOverlap: true
            }, { status: 409 });
        }

        // 2. Insertion
        const { data, error } = await supabase
            .from('activities')
            .insert([{ title, date, start_time, end_time, type, subject_id: subject_id || null }])
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ id: data.id, success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
