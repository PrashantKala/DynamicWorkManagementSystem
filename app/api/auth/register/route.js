import { NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';
import bcrypt from 'bcryptjs';

export async function POST(request) {
    try {
        const { username, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json({ success: false, message: 'Username and password are required' }, { status: 400 });
        }
        
        const client = await clientPromise;
        const db = client.db("jewelflow");

        // Check if user already exists
        const existingUser = await db.collection('users').findOne({ username });
        if (existingUser) {
            return NextResponse.json({ success: false, message: 'Username already exists' }, { status: 409 });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await db.collection('users').insertOne({
            username,
            password: hashedPassword,
            createdAt: new Date(),
        });

        return NextResponse.json({ success: true, message: 'User registered successfully', userId: result.insertedId }, { status: 201 });

    } catch (error) {
        console.error("API Error:", error);
        return NextResponse.json({ success: false, message: 'Server error during registration' }, { status: 500 });
    }
}
