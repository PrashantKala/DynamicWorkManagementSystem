import { NextResponse } from 'next/server';
import clientPromise from '../../../../../lib/mongodb';
import { ObjectId } from 'mongodb';
import jwt from 'jsonwebtoken';

// Helper to get the current user from the token
const getUserFromToken = (req) => {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    try {
        // Ensure JWT_SECRET is available
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not defined.");
            return null;
        }
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
        console.error("Token verification failed:", e.message);
        return null;
    }
};

// POST /api/teams/[teamId]/members (Add a member)
export async function POST(req, { params }) {
    try {
        const currentUser = getUserFromToken(req);
        if (!currentUser || !currentUser.id) { // Check for user.id from token payload
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const { teamId } = params;
        const { userIdToAdd } = await req.json();

        if (!ObjectId.isValid(teamId) || !ObjectId.isValid(userIdToAdd)) {
            return NextResponse.json({ success: false, message: 'Invalid Team or User ID provided' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow"); // Ensure DB name matches
        const teamsCollection = db.collection('teams');
        const orgsCollection = db.collection('organizations');
        const newMemberId = new ObjectId(userIdToAdd);

        // 1. Verify the current user is the owner/lead of the team
        //    (Using ownerId for now, could be expanded to check for 'Lead' role in members array)
        const team = await teamsCollection.findOne({
            _id: new ObjectId(teamId),
            // Ensure the inviter has permission (is owner or lead)
             $or: [
                { ownerId: new ObjectId(currentUser.id) },
                { members: { $elemMatch: { userId: new ObjectId(currentUser.id), role: 'Lead' } } }
             ]
        });

        if (!team) {
            return NextResponse.json({ success: false, message: 'Forbidden: You do not have permission to add members to this team or the team does not exist.' }, { status: 403 });
        }

        // 2. **CRITICAL FIX**: Add the user as an object { userId, role } to the team's members array
        const addMemberResult = await teamsCollection.updateOne(
            { _id: new ObjectId(teamId) },
            // Use $addToSet to add the member object, preventing duplicates based on the entire object
            { $addToSet: { members: { userId: newMemberId, role: 'Member' } } }
        );

        // 3. **CRITICAL FIX**: Also add the user to the parent organization's members list if they aren't already there.
        if (team.organizationId) {
             await orgsCollection.updateOne(
                 { _id: team.organizationId },
                 { $addToSet: { members: newMemberId } }
             );
        } else {
            console.warn(`Team ${teamId} does not have an organizationId. Cannot add member to org.`);
        }


        // Fetch the updated team using aggregation to populate member details for the response
        const updatedTeamWithDetails = await teamsCollection.aggregate([
             { $match: { _id: new ObjectId(teamId) } },
             { $lookup: { from: 'users', localField: 'members.userId', foreignField: '_id', as: 'memberDetails' } },
             { $addFields: {
                 members: { $map: {
                     input: "$members",
                     as: "member",
                     in: { $let: {
                         vars: { userDetail: { $first: { $filter: { input: "$memberDetails", cond: { $eq: ["$$this._id", "$$member.userId"] } } } } },
                         in: { $mergeObjects: [ "$$member", { username: "$$userDetail.username" } ] }
                     } }
                 } }
             } },
             { $project: { memberDetails: 0 } }
        ]).next();


        // Determine message based on whether the member was newly added or already existed
        const message = addMemberResult.modifiedCount > 0 ? 'Member added successfully' : 'User is already a member';

        return NextResponse.json({ success: true, message: message, data: updatedTeamWithDetails });

    } catch (error) {
        console.error("API Error in POST /api/teams/[teamId]/members:", error);
        return NextResponse.json({ success: false, message: 'Failed to add member', error: error.message }, { status: 500 });
    }
}


// DELETE /api/teams/[teamId]/members (Remove a member)
export async function DELETE(req, { params }) {
    try {
        const currentUser = getUserFromToken(req);
        if (!currentUser || !currentUser.id) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const { teamId } = params;
        const { searchParams } = new URL(req.url);
        const memberIdToRemove = searchParams.get('memberId');

        if (!ObjectId.isValid(teamId) || !ObjectId.isValid(memberIdToRemove)) {
            return NextResponse.json({ success: false, message: 'Invalid Team or Member ID provided' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db("jewelflow");
        const teamsCollection = db.collection('teams');
        const memberObjectId = new ObjectId(memberIdToRemove);

        // 1. Verify the current user has permission (is owner or lead)
        const team = await teamsCollection.findOne({
            _id: new ObjectId(teamId),
             $or: [
                { ownerId: new ObjectId(currentUser.id) },
                { members: { $elemMatch: { userId: new ObjectId(currentUser.id), role: 'Lead' } } }
             ]
        });

        if (!team) {
            return NextResponse.json({ success: false, message: 'Forbidden: You do not have permission to remove members from this team.' }, { status: 403 });
        }

        // Prevent owner/lead from removing themselves (though the UI should prevent this too)
        if (memberObjectId.equals(team.ownerId) || memberObjectId.equals(currentUser.id)) {
             return NextResponse.json({ success: false, message: 'Cannot remove the team owner or yourself.' }, { status: 400 });
        }


        // 2. **CRITICAL FIX**: Pull the member *object* based on the userId
        const result = await teamsCollection.updateOne(
            { _id: new ObjectId(teamId) },
            { $pull: { members: { userId: memberObjectId } } } // Match the object structure
        );

        if (result.modifiedCount === 0) {
            return NextResponse.json({ success: false, message: 'Member not found in team' }, { status: 404 });
        }

        // Fetch the updated team using aggregation to return populated details
         const updatedTeamWithDetails = await teamsCollection.aggregate([
             { $match: { _id: new ObjectId(teamId) } },
             { $lookup: { from: 'users', localField: 'members.userId', foreignField: '_id', as: 'memberDetails' } },
             { $addFields: {
                 members: { $map: {
                     input: "$members",
                     as: "member",
                     in: { $let: {
                         vars: { userDetail: { $first: { $filter: { input: "$memberDetails", cond: { $eq: ["$$this._id", "$$member.userId"] } } } } },
                         in: { $mergeObjects: [ "$$member", { username: "$$userDetail.username" } ] }
                     } }
                 } }
             } },
             { $project: { memberDetails: 0 } }
        ]).next();

        // Note: We are NOT removing the user from the organization here.
        // They might be part of other teams in the same org.

        return NextResponse.json({ success: true, message: "Member removed successfully", data: updatedTeamWithDetails });

    } catch (error) {
        console.error("API Error in DELETE /api/teams/[teamId]/members:", error);
        return NextResponse.json({ success: false, message: 'Failed to remove member', error: error.message }, { status: 500 });
    }
}