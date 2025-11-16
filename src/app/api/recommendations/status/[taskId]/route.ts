import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG } from '@/config/api';

interface Params {
    taskId: string;
}

export async function GET(
    request: NextRequest,
    { params }: { params: Params }
) {
    const awaitedParams = await params;
    const { taskId } = awaitedParams;

    if (!taskId) {
        return NextResponse.json({ error: 'taskId is required' }, { status: 400 });
    }

    try {
        const url = `${API_CONFIG.FASTAPI_URL}/recommendations/status/${taskId}`;
        console.log('Fetching recommendation status from:', url);

        const response = await fetch(url, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('FastAPI status error:', errorData);
            return NextResponse.json(
                { error: errorData.detail || 'Failed to fetch task status' },
                { status: response.status }
            );
        }

        const taskStatus = await response.json();
        console.log('Task status fetched successfully:', taskStatus);

        return NextResponse.json({ task: taskStatus });

    } catch (error) {
        console.error('Status API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch task status' },
            { status: 500 }
        );
    }
}
