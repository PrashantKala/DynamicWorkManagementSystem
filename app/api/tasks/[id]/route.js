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
    } catch (e) {
        console.error("Token verification failed:", e.message);
        return null;
    }
};

// Helper to get task details and check user's role in the task's team
const getTaskAndUserRole = async (db, userId, taskId) => {
    if (!ObjectId.isValid(taskId)) return { task: null };
    
    const task = await db.collection('tasks').findOne({ _id: new ObjectId(taskId) });
    if (!task) return { task: null };

    const team = await db.collection('teams').findOne({
        _id: task.teamId,
        'members.userId': new ObjectId(userId)
    });

    if (!team) return { task, role: null, isMember: false };

    const member = team.members.find(m => m.userId.equals(new ObjectId(userId)));
    return { task, role: member?.role || 'Member', isMember: true };
};


// PUT /api/tasks/[id] - Update a task
export async function PUT(req, { params }) { // Note: { params } is destructured from the second argument
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }
        
        // **BUG FIX**: 'params' is correctly destructured from the second argument
        const { id } = params; 
        const updates = await req.json();
        const userId = user.id;

        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, message: 'Invalid Task ID format.' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");
        const { task, isMember } = await getTaskAndUserRole(db, userId, id);

        if (!task) return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
        if (!isMember) return NextResponse.json({ success: false, message: 'Forbidden: You are not a member of this task\'s team.' }, { status: 403 });

        const updateDoc = { $set: {} };
        if (updates.status) updateDoc.$set.status = updates.status;
        updateDoc.$set.updatedAt = new Date(); // Always update timestamp on change

        const result = await db.collection('tasks').updateOne({ _id: new ObjectId(id) }, updateDoc);
        if (result.matchedCount === 0) {
            return NextResponse.json({ success: false, message: 'Task not found during update' }, { status: 404 });
        }

        const updatedTask = await db.collection('tasks').findOne({ _id: new ObjectId(id) });
        return NextResponse.json({ success: true, data: updatedTask });
        
    } catch (error) {
        console.error("API Error PUT /api/tasks/[id]:", error);
        return NextResponse.json({ success: false, message: 'Failed to update task' }, { status: 500 });
    }
}

// DELETE /api/tasks/[id] - Delete a task
export async function DELETE(req, { params }) { // Note: { params } is destructured
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        // **BUG FIX**: 'params' is correctly destructured from the second argument
        const { id } = params;
        const userId = user.id;
        
        if (!ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, message: 'Invalid Task ID format.' }, { status: 400 });
        }
        
        const client = await clientPromise;
        const db = client.db("jewelflow");
        const { task, role, isMember } = await getTaskAndUserRole(db, userId, id);
        
        if (!task) return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
        if (!isMember) return NextResponse.json({ success: false, message: 'Forbidden: You are not a member of this task\'s team.' }, { status: 403 });

        // Permission Check: Allow deletion if user is a Team Lead, the creator, or an assignee.
        const userObjectId = new ObjectId(userId);
        const isCreator = task.createdBy.equals(userObjectId);
        const isAssignee = Array.isArray(task.assignees) && task.assignees.some(assigneeId => assigneeId.equals(userObjectId));
        
        if (role !== 'Lead' && !isCreator && !isAssignee) {
             return NextResponse.json({ success: false, message: 'Forbidden: You do not have permission to delete this task.' }, { status: 403 });
        }

        const result = await db.collection('tasks').deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 0) {
            return NextResponse.json({ success: false, message: 'Task not found during delete operation' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: {} }, { status: 200 });

    } catch (error) {
        console.error("API Error DELETE /api/tasks/[id]:", error);
        return NextResponse.json({ success: false, message: 'Failed to delete task' }, { status: 500 });
    }
}