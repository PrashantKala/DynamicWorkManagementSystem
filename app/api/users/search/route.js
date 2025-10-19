import { NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';
import { ObjectId } from 'mongodb';
import jwt from 'jsonwebtoken';

// Helper to get the current user from the token
const getUserFromToken = (req) => {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
        return null;
    }
};

// GET /api/users/search?username=...
export async function GET(req) {
    try {
        const currentUser = getUserFromToken(req);
        if (!currentUser) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const usernameQuery = searchParams.get('username');

        if (!usernameQuery) {
            return NextResponse.json({ success: false, message: 'Username query parameter is required' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");

        // Find users that match the search query, but exclude the current user from the results.
        // Using a case-insensitive regex for a better search experience.
        const users = await db.collection('users').find({
            username: { $regex: `^${usernameQuery}`, $options: 'i' },
            _id: { $ne: new ObjectId(currentUser.id) }
        }).limit(10).project({ password: 0 }).toArray(); // Exclude password from results

        return NextResponse.json({ success: true, data: users });

    } catch (error) {
        console.error("API Error in GET /api/users/search:", error);
        return NextResponse.json({ success: false, message: 'Failed to search for users', error: error.message }, { status: 500 });
    }
}
