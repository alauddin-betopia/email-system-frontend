
import dayjs from "dayjs";

/**
 * Interface for the formatted data used in your UI components
 */
export interface MappedMeeting {
  id: number;
  name: string;
  email: string;
  date: string;
  time: string;
  end_time: string;
  status: string;
  created_time: string;
  type: string;
  message: string;
  color: string;
  meetingUrl: string | null;
  rawDate: Date;
}

/**
 * Interface representing the raw structure of the API response 
 * to satisfy the 'no-explicit-any' linter rule.
 */
interface ApiMeetingItem {
  id: number;
  visitor_name?: string | null;
  visitor_email?: string | null;
  message?: string | null;
  start_utc: string;
  start_time_local?: string;
  end_time_local?: string;
  status?: string;
  created_at?: string;
  video_meeting?: {
    provider?: string;
    meeting_url?: string | null;
  } | null;
  visitor?: {
    name?: string;
    email?: string;
  } | null;
}

/**
 * Maps raw API meeting data to a cleaner MappedMeeting format.
 * Converts 24h time to 12h AM/PM format and extracts visitor details.
 */
export const mapMeetingFromApi = (item: ApiMeetingItem): MappedMeeting => {
  // 1. Handle Visitor Data (Check nested object first, then flat keys)
  const visitorName = item.visitor?.name || item.visitor_name || "Unknown Visitor";
  const visitorEmail = item.visitor?.email || item.visitor_email || "N/A";

  // 2. Convert Time to 12-hour AM/PM (e.g., "17:21:55" -> "5:21 PM")
  const formattedTime = item.start_time_local 
    ? dayjs(`2000-01-01 ${item.start_time_local}`).format("h:mm A") 
    : "N/A";

    const formattedTimeEnd = item.end_time_local 
    ? dayjs(`2000-01-01 ${item.end_time_local}`).format("h:mm A") 
    : "N/A";

  // 3. Return the mapped object
  return {
    id: item.id,
    name: visitorName,
    email: visitorEmail,
    date: dayjs(item.start_utc).format("MMM DD, YYYY"),
    time: formattedTime,
    end_time: formattedTimeEnd,
    status: item.status 
      ? item.status.charAt(0).toUpperCase() + item.status.slice(1) 
      : "Pending",
    type: item.video_meeting?.provider === "google_meet" ? "Google Meet" : "Video Call",
    message: item.message || "No message provided",
    created_time: item.created_at
                  ? dayjs(item.created_at).format("MMM DD, YYYY h:mm A")
                  : "N/A",
    color: item.status === "confirmed" ? "#0ca678" : "#f03e3e",
    meetingUrl: item.video_meeting?.meeting_url || null,
    rawDate: new Date(item.start_utc),
  };
};