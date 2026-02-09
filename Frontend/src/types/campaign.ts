export interface FailedUser {
  email: string;
  reason: string;
}

export interface CampaignResponse {
  total: number;
  sent: number;
  failed: number;
  failedUsers: FailedUser[];
  duration:any
}
