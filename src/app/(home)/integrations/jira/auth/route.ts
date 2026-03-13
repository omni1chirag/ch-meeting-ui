import { NextRequest, NextResponse } from "next/server";
import crypto from 'crypto';

export async function GET(req: NextRequest) {
    const returnTo = req.nextUrl.searchParams.get('returnTo') || '/';
    const redirectUri = process.env.ATLASSIAN_REDIRECT_URI;
    const clientId = process.env.ATLASSIAN_CLIENT_ID;
    if (!clientId || !redirectUri) {
        throw new Error("Missing Atlassian environment variables");
    }
    // todo: store this in DB/session for higher security
    const statePayload = {
        csrf: crypto.randomBytes(16).toString('hex'),
        returnTo,
    };

    const state = Buffer.from(JSON.stringify(statePayload)).toString('base64');

    const scopes = [
        "read:jira-work",
        "manage:jira-project",
        "manage:jira-configuration",
        "read:jira-user",
        "write:jira-work",
        "manage:jira-webhook",
        "manage:jira-data-provider",
        "offline_access", // for refresh tokens
    ];

    const authUrl =
        `https://auth.atlassian.com/authorize?` +
        `audience=api.atlassian.com&` +
        `client_id=${clientId}&` +
        `scope=${encodeURIComponent(scopes.join(" "))}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `state=${state}&` +
        `response_type=code&` +
        `prompt=consent`;

    return NextResponse.redirect(authUrl);

}