import { NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';
import { ObjectId } from 'mongodb';
import jwt from 'jsonwebtoken';

// Helper function to get the logged-in user from the authorization token
const getUserFromToken = (req) => {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    try {
        if (!process.env.JWT_SECRET) return null;
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
        console.error("Token verification failed:", e.message);
        return null;
    }
};

// GET /api/tasks - Fetches all tasks from all teams the user is a member of
export async function GET(req) {
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");
        const userId = new ObjectId(user.id);

        // First, find all teams the user is a member of
        const userTeams = await db.collection('teams').find({ 'members.userId': userId }).project({ _id: 1 }).toArray();
        const teamIds = userTeams.map(team => team._id);

        if (teamIds.length === 0) {
            return NextResponse.json({ success: true, data: [] }); // No teams means no tasks
        }

        // Then, fetch all tasks that belong to any of those teams
        const tasks = await db.collection('tasks').find({ teamId: { $in: teamIds } }).sort({ createdAt: -1 }).toArray();

        return NextResponse.json({ success: true, data: tasks });
    } catch (error) {
        console.error("API Error GET /api/tasks:", error);
        return NextResponse.json({ success: false, message: 'Failed to fetch tasks', error: error.message }, { status: 500 });
    }
}

// POST /api/tasks - Creates a new task, with logic for self-initiated tasks and supervisors
export async function POST(req) {
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const taskData = await req.json();
        const userId = new ObjectId(user.id);

        // Validation for required fields
        if (!taskData.title || !taskData.teamId || !ObjectId.isValid(taskData.teamId)) {
            return NextResponse.json({ success: false, message: 'Title and a valid Team ID are required' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");

        // Permission Check: Ensure user is a member of the team they are creating a task in
        const team = await db.collection('teams').findOne({
            _id: new ObjectId(taskData.teamId),
            'members.userId': userId
        });
        if (!team) {
            return NextResponse.json({ success: false, message: 'Forbidden: You are not a member of this team.' }, { status: 403 });
        }
        
        const userMembership = team.members.find(m => m.userId.equals(userId));
        const userRole = userMembership?.role || 'Member';

        let assignees = [];
        // Members can only assign to themselves. Leads can assign to anyone in the team.
        if (userRole === 'Lead' && taskData.assignees && taskData.assignees.length > 0) {
            assignees = taskData.assignees.map(id => new ObjectId(id));
        } else {
            assignees = [userId]; // Default to self-assigning for Members or if no assignees provided
        }

        const newTask = {
            title: taskData.title,
            description: taskData.description || "",
            status: "To Do",
            teamId: new ObjectId(taskData.teamId),
            teamName: taskData.teamName || team.name, // Use provided team name or fetch from team object
            createdBy: userId,
            createdAt: new Date(),
            priority: taskData.priority || 'Medium',
            dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
            assignees: assignees,
            // Add supervisorId if it's provided and valid (for self-initiated tasks)
            supervisorId: taskData.supervisorId && ObjectId.isValid(taskData.supervisorId) ? new ObjectId(taskData.supervisorId) : null,
        };

        const result = await db.collection('tasks').insertOne(newTask);
        const createdTask = await db.collection('tasks').findOne({ _id: result.insertedId });

        return NextResponse.json({ success: true, data: createdTask }, { status: 201 });
    } catch (error) {
        console.error("API Error POST /api/tasks:", error);
        return NextResponse.json({ success: false, message: 'Failed to create task', error: error.message }, { status: 500 });
    }
}