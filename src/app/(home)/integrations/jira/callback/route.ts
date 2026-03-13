import { apiServerFetch } from "@/lib/api-server-client";
import { JiraAuthToken } from "@/types/oauth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const code = req.nextUrl.searchParams.get('code');
    const stateEncoded = req.nextUrl.searchParams.get('state');

    if (!code || !stateEncoded) {
        return NextResponse.redirect(new URL('/', req.url));
    }

    let returnTo = '/';
    try {
        const state = JSON.parse(
            Buffer.from(stateEncoded, 'base64').toString('utf-8')
        );
        returnTo = state.returnTo || '/';
    } catch (e) {
        console.error("Failed to parse state", e);
    }

    // 1. Exchange code for Atlassian tokens
    console.log("Exchanging code for tokens...");
    const tokenResponse = await fetch(
        'https://auth.atlassian.com/oauth/token',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                grant_type: 'authorization_code',
                client_id: process.env.ATLASSIAN_CLIENT_ID,
                client_secret: process.env.ATLASSIAN_CLIENT_SECRET,
                code,
                redirect_uri: process.env.ATLASSIAN_REDIRECT_URI,
            }),
        }
    );
    console.log("Atlassian Status:", tokenResponse.status);

    if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text();
        console.error("Atlassian Error Body:", errorText);
        return NextResponse.json({ error: "Atlassian exchange failed", details: errorText }, { status: 500 });
    }

    const tokens = await tokenResponse.json() as JiraAuthToken;
    tokens.provider = "JIRA";
    console.log("Tokens received successfully:", !!tokens.access_token);

    try {
        // apiServerFetch automatically handles the Cookie forwarding
        await apiServerFetch("/oauth/connection", {
            method: "POST",
            body: JSON.stringify(tokens),
            authRequired: true,
        });

        // 3. Success: Close the popup and notify the parent window
        return new NextResponse(
            `<html>
                <body style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;">
                    <script>
                        if (window.opener) {
                            window.opener.postMessage({ type: "JIRA_CONNECTED" }, "*");
                            window.close();
                        } else {
                            window.location.href = "${returnTo}";
                        }
                    </script>
                    <p>Jira connected successfully. Closing window...</p>
                </body>
            </html>`,
            { headers: { "Content-Type": "text/html" } }
        );

    } catch (error) {
        console.error("Backend storage failed:", error);
        return NextResponse.json({ error: "Could not save Jira connection", details: tokens }, { status: 500 });
    }
}