import { getSupabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    return NextResponse.json({ message: "Use PUT or DELETE" }, { status: 405 });
}

export async function DELETE(request, { params }) {
    const supabase = getSupabase();
    try {
        const { id } = await params;
        const { error } = await supabase
            .from('subjects')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    const supabase = getSupabase();
    try {
        const { id } = await params;
        const { name, coefficient } = await request.json();
        const { error } = await supabase
            .from('subjects')
            .update({ name, coefficient: parseFloat(coefficient) })
            .eq('id', id);

        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
