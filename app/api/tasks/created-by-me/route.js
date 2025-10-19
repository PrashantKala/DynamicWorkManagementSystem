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

// GET /api/tasks/created-by-me
export async function GET(req) {
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");
        const userId = new ObjectId(user.id);

        // Find tasks where the user is the creator OR the designated supervisor
        const tasks = await db.collection('tasks').aggregate([
            {
                $match: {
                    $or: [
                        { createdBy: userId },
                        { supervisorId: userId }
                    ]
                }
            },
            { // Join with users collection to get assignee details
                $lookup: {
                    from: 'users',
                    localField: 'assignees',
                    foreignField: '_id',
                    as: 'assigneeDetails'
                }
            },
            { // Reshape the output to include assignee usernames
                $project: {
                    title: 1,
                    status: 1,
                    priority: 1,
                    dueDate: 1,
                    teamName: 1,
                    createdAt: 1,
                    assignees: {
                        $map: {
                           input: "$assigneeDetails",
                           as: "ad",
                           in: { _id: "$$ad._id", username: "$$ad.username" }
                        }
                    }
                }
            }
        ]).sort({ createdAt: -1 }).toArray();

        return NextResponse.json({ success: true, data: tasks });
    } catch (error) {
        console.error("API Error GET /api/tasks/created-by-me:", error);
        return NextResponse.json({ success: false, message: 'Failed to fetch created tasks', error: error.message }, { status: 500 });
    }
}