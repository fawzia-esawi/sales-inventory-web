export type LoginRequest = {
    username: string;
    password: string;
};

export type LoginResponse = {
    token: string;
    expiresAt: string;
};
export type CurrentUser = {
    id: number;
    fullName: string;
    username: string;
    permissions: string[];
};