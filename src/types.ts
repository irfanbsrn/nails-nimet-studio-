export interface Service {
  id: number;
  category: string;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
  is_popular: number;
}

export interface Campaign {
  id: number;
  title: string;
  description: string;
  discount_text: string;
  valid_until?: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  image_url: string;
  likes: number;
}

export interface Appointment {
  id: number;
  full_name?: string;
  phone?: string;
  service_id: number;
  service_name: string;
  service_category: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';
  total_price: number;
  points_earned: number;
  loyalty_points?: number;
  notes?: string;
}
