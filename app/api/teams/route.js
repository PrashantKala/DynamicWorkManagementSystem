import { NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';
import { ObjectId } from 'mongodb';
import jwt from 'jsonwebtoken';

// Helper function to get user from token
const getUserFromToken = (req) => {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    try {
        // Ensure JWT_SECRET is available
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not defined in environment variables.");
            return null;
        }
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
        console.error("Token verification failed:", e.message);
        return null;
    }
};

// **CORRECTED**: GET now requires and correctly uses an 'orgId' query parameter
export async function GET(req) {
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            console.log("GET /api/teams: Unauthorized - No valid user token found.");
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const orgId = searchParams.get('orgId');

        // Ensure a valid orgId is provided by the frontend
        if (!orgId || !ObjectId.isValid(orgId)) {
             console.log(`GET /api/teams: Bad Request - Invalid or missing orgId: ${orgId}`);
            return NextResponse.json({ success: false, message: 'A valid Organization ID is required' }, { status: 400 });
        }
        
        const client = await clientPromise;
        const db = client.db("jewelflow"); // Ensure DB name matches

        console.log(`GET /api/teams: Fetching teams for orgId: ${orgId} and userId: ${user.id}`);

        // Aggregation pipeline to find teams for the specified org AND where user is member, then populate member details
        const teams = await db.collection('teams').aggregate([
            {
                $match: {
                    organizationId: new ObjectId(orgId), // Filter by Organization ID
                    'members.userId': new ObjectId(user.id) // Ensure the current user is a member
                }
            },
            {
                $lookup: { // Join with users collection to get usernames etc.
                    from: 'users',
                    localField: 'members.userId',
                    foreignField: '_id',
                    as: 'memberDetails'
                }
            },
            {
                $addFields: { // Add the username into each member object in the members array
                    members: {
                        $map: {
                            input: "$members",
                            as: "member",
                            in: {
                                $let: {
                                    vars: {
                                        // Find the matching user detail from the lookup result
                                        userDetail: {
                                             $first: {
                                                $filter: {
                                                    input: "$memberDetails",
                                                    cond: { $eq: ["$$this._id", "$$member.userId"] }
                                                }
                                            }
                                        }
                                    },
                                    in: {
                                        // Merge the original member object (userId, role) with the username
                                        $mergeObjects: [
                                            "$$member",
                                            { username: "$$userDetail.username" } // Add username field
                                        ]
                                    }
                                }
                            }
                        }
                    }
                }
            },
            { $project: { memberDetails: 0 } } // Remove the temporary lookup field
        ]).toArray();

        console.log(`GET /api/teams: Found ${teams.length} teams for org ${orgId} where user ${user.username} is a member.`);
        
        return NextResponse.json({ success: true, data: teams });

    } catch (error) {
        console.error("API Error in GET /api/teams:", error);
        return NextResponse.json({ success: false, message: 'Failed to fetch teams', error: error.message }, { status: 500 });
    }
}


// POST /api/teams - Create a new team within an organization
export async function POST(req) {
    try {
        const user = getUserFromToken(req);
        if (!user || !user.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const { teamName, organizationId } = await req.json();

        if (!teamName || !organizationId || !ObjectId.isValid(organizationId)) {
            return NextResponse.json({ success: false, message: 'Team name and valid organization ID are required' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");

        // Ensure user is part of the organization
        const org = await db.collection('organizations').findOne({
            _id: new ObjectId(organizationId),
            members: new ObjectId(user.id)
        });

        if (!org) {
            return NextResponse.json({ success: false, message: 'Forbidden: You are not a member of this organization.' }, { status: 403 });
        }

        const newTeam = {
            name: teamName,
            organizationId: new ObjectId(organizationId),
            ownerId: new ObjectId(user.id),
            members: [{ userId: new ObjectId(user.id), role: 'Lead' }], // Creator is the Lead
            createdAt: new Date(),
        };

        const result = await db.collection('teams').insertOne(newTeam);

        // Fetch the created team again using aggregation to populate member details
        const createdTeamWithDetails = await db.collection('teams').aggregate([
             { $match: { _id: result.insertedId } },
             { $lookup: { from: 'users', localField: 'members.userId', foreignField: '_id', as: 'memberDetails' } },
             { $addFields: { /* Same $addFields as GET */
                 members: { $map: { /* ... */ input: "$members", as: "member", in: { $let: { /* ... */ vars: { userDetail: { /* ... */ } }, in: { $mergeObjects: [ "$$member", { username: "$$userDetail.username" } ] } } } } }
             } },
             { $project: { memberDetails: 0 } }
        ]).next(); // Use .next() as we expect only one result

        return NextResponse.json({ success: true, data: createdTeamWithDetails || newTeam }, { status: 201 });

    } catch (error) {
        console.error("API Error in POST /api/teams:", error);
        return NextResponse.json({ success: false, message: 'Failed to create team', error: error.message }, { status: 500 });
    }
}