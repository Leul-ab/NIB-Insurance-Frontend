import api from '../../axios';

/* =========================
   Types
========================= */

export interface CreateStaffAnnouncementRequest {
  title: string;
  content: string;
  systemWide: boolean;
}

export interface StaffAnnouncement {
  id: string;
  title: string;
  content: string;
  systemWide: boolean;
  createdAt: string;
}

/* =========================
   Create Announcement
========================= */

/**
 * Create a staff announcement (Manager only)
 */
export const createStaffAnnouncement = async (
  data: CreateStaffAnnouncementRequest
): Promise<StaffAnnouncement> => {
  const response = await api.post<StaffAnnouncement>(
    '/Manager/staff-announcements',
    data
  );

  return response.data;
};
 