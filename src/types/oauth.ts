export interface JiraAuthToken {
    access_token: string;
    expires_in: number;
    token_type: string;
    refresh_token: string;
    scope: string;
    expires_at: Date;
    provider: string;
    authenticated: boolean;
}