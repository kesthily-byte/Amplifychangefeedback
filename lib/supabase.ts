import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ActivityItem {
  title: string;
  description: string;
  image_url: string;
}

export interface ImpactStat {
  label: string;
  value: string;
}

export interface UpcomingActivity {
  title: string;
  status: string;
  date: string;
  location: string;
  description: string;
  audience: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  short_tagline: string;
  cover_image_url: string | null;
  donor_name: string;
  donor_logo_url: string | null;
  start_date: string;
  end_date: string;
  current_stage: string;
  progress_percent: number;
  budget: string;
  officer_name: string;
  officer_role: string;
  officer_email: string;
  officer_phone: string;
  description: string;
  goal: string;
  objectives: string[];
  activities: ActivityItem[];
  active_dzongkhags: string[];
  impact_stats: ImpactStat[];
  upcoming_activities?: UpcomingActivity[];
  display_order: number;
}

export interface ProjectReport {
  id: string;
  project_id: string;
  title: string;
  quarter_label: string;
  file_url: string;
  file_size: string;
  published_date: string;
}

export interface ProjectGalleryItem {
  id: string;
  project_id: string;
  image_url: string;
  caption: string;
  dzongkhag: string;
  activity_date: string;
}

export const BHUTAN_DZONGKHAGS = [
  'Bumthang', 'Chukha', 'Dagana', 'Gasa', 'Haa',
  'Lhuntse', 'Mongar', 'Paro', 'Pema Gatshel', 'Punakha',
  'Samdrup Jongkhar', 'Samtse', 'Sarpang', 'Thimphu', 'Trashigang',
  'Trashiyangtse', 'Trongsa', 'Tsirang', 'Wangdue Phodrang', 'Zhemgang'
];
