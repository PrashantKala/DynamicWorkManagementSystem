import { NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(request) {
    try {
        const { username, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json({ success: false, message: 'Username and password are required' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");
        
        // Find user by username
        const user = await db.collection('users').findOne({ username });
        if (!user) {
            return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 });
        }

        // Create JWT
        const payload = { 
            id: user._id, 
            username: user.username 
        };
        
        const token = jwt.sign(
            payload, 
            process.env.JWT_SECRET, 
            { expiresIn: '1h' }
        );

        return NextResponse.json({ success: true, token: token }, { status: 200 });

    } catch (error) {
        console.error("API Error:", error);
        return NextResponse.json({ success: false, message: 'Server error during login' }, { status: 500 });
    }
}
