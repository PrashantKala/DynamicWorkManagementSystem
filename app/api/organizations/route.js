import { NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';
import { ObjectId } from 'mongodb';
import jwt from 'jsonwebtoken';

// Helper to get user from token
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

// GET /api/organizations - Fetch all organizations a user is a member of
export async function GET(req) {
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }
        
        const client = await clientPromise;
        const db = client.db("jewelflow");

        const organizations = await db.collection('organizations').find({
            members: new ObjectId(user.id)
        }).toArray();

        return NextResponse.json({ success: true, data: organizations });
    } catch (error) {
        console.error("API Error in GET /api/organizations:", error);
        return NextResponse.json({ success: false, message: 'Failed to fetch organizations' }, { status: 500 });
    }
}

// POST /api/organizations - Create a new organization
export async function POST(req) {
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }
        
        const { orgName } = await req.json();
        if (!orgName) {
            return NextResponse.json({ success: false, message: 'Organization name is required' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");
        
        const newOrg = {
            name: orgName,
            ownerId: new ObjectId(user.id),
            admins: [new ObjectId(user.id)], // The creator is the first admin
            members: [new ObjectId(user.id)], // And the first member
            createdAt: new Date(),
        };

        const result = await db.collection('organizations').insertOne(newOrg);
        const createdOrg = await db.collection('organizations').findOne({ _id: result.insertedId });

        return NextResponse.json({ success: true, data: createdOrg }, { status: 201 });
    } catch (error) {
        console.error("API Error in POST /api/organizations:", error);
        return NextResponse.json({ success: false, message: 'Failed to create organization' }, { status: 500 });
    }
}
