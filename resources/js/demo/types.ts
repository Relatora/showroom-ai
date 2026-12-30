import type {
    ActivityType,
    CrmOptions,
    LeadStage,
    LeadTemperature,
    UserSummary,
    Vehicle,
} from '@/types/crm';

/** Rows as `php artisan showroom:demo-export` writes them. Relations are ids, not objects. */

export type UserRow = UserSummary & { email: string };

export type CustomerRow = {
    id: number;
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string | null;
    city: string | null;
    province: string | null;
    preferred_contact: string;
    customer_since: string | null;
};

export type VehicleRow = Omit<Vehicle, 'days_on_lot' | 'leads_count'> & {
    arrived_on: string;
};

export type LeadRow = {
    id: number;
    customer_id: number;
    assigned_user_id: number | null;
    vehicle_id: number | null;
    source: string;
    stage: LeadStage;
    temperature: LeadTemperature;
    budget_max: number | null;
    interest: string;
    trade_in: string | null;
    position: number;
    lost_reason: string | null;
    last_contacted_at: string | null;
    next_follow_up_at: string | null;
    closed_at: string | null;
    created_at: string;
    updated_at: string;
};

export type ActivityRow = {
    id: number;
    lead_id: number;
    user_id: number | null;
    type: ActivityType;
    body: string;
    meta: Record<string, unknown> | null;
    occurred_at: string;
};

export type AppointmentRow = {
    id: number;
    lead_id: number;
    user_id: number;
    vehicle_id: number | null;
    type: string;
    status: string;
    starts_at: string;
    ends_at: string;
    notes: string | null;
};

export type ChunkRow = {
    id: number;
    position: number;
    heading: string | null;
    content: string;
    token_estimate: number;
};

export type DocumentRow = {
    id: number;
    title: string;
    category: string;
    original_name: string;
    size_bytes: number;
    status: string;
    error: string | null;
    chunks_count: number;
    uploaded_by: string | null;
    indexed_at: string | null;
    created_at: string | null;
    chunks: ChunkRow[];
};

/** What a visitor can change. Everything else is the same for everyone. */
export type Tables = {
    leads: LeadRow[];
    activities: ActivityRow[];
    appointments: AppointmentRow[];
};

export type Dealership = Tables & {
    exported_at: string;
    options: CrmOptions;
    categories: Record<string, string>;
    users: UserRow[];
    customers: CustomerRow[];
    vehicles: VehicleRow[];
    documents: DocumentRow[];
};
