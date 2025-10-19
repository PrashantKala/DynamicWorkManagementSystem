import { NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';
import { ObjectId } from 'mongodb';
import jwt from 'jsonwebtoken';

// Helper function to get user from token
const getUserFromToken = (req) => {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    try {
        if (!process.env.JWT_SECRET) return null;
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) { return null; }
};

// GET /api/tasks/assigned-to-me
export async function GET(req) {
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");
        const userId = new ObjectId(user.id);

        // Find all tasks where the current user's ID is in the 'assignees' array
        const tasks = await db.collection('tasks').find({ 
            assignees: userId 
        }).sort({ createdAt: -1 }).toArray(); // Sort by newest first

        return NextResponse.json({ success: true, data: tasks });
    } catch (error) {
        console.error("API Error GET /api/tasks/assigned-to-me:", error);
        return NextResponse.json({ success: false, message: 'Failed to fetch assigned tasks', error: error.message }, { status: 500 });
    }
}