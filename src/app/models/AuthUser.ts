export interface AuthUser {
  id: string;
  username?: string;
  displayName?: string;
  email?: string;
  avatarUrl?: string;
  online?: boolean;
  roles: string[];
}
