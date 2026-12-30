import type { ActivityType, LeadStage } from '@/types/crm';
import { canSee } from './pages';
import type { Change } from './state';
import type { Dealership, LeadRow, UserRow } from './types';

const text = (value: unknown): string =>
    typeof value === 'string' ? value.trim() : '';

/**
 * What a visitor can change, following the same rules as the Laravel form requests and actions:
 * who may do it, what's valid, and what else it touches.
 */

type Toast = { type: 'success' | 'info' | 'error'; message: string };
export type Outcome =
    | { ok: true; toast?: Toast }
    | { ok: false; status: 403 | 404 }
    | { ok: false; status: 422; errors: Record<string, string> };

const CONTACT: ActivityType[] = [
    'call',
    'email',
    'sms',
    'meeting',
    'test_drive',
];
const forbidden: Outcome = { ok: false, status: 403 };
const missing: Outcome = { ok: false, status: 404 };
const invalid = (field: string, message: string): Outcome => ({
    ok: false,
    status: 422,
    errors: { [field]: message },
});

/** Returns null for anything the demo doesn't do. Changes `data` in place. */
export function apply(
    data: Dealership,
    user: UserRow,
    { method, path, data: input, at }: Change,
): Outcome | null {
    const [, section, id, action] = path.split('/');
    const route = `${method} ${section}/:id${action ? `/${action}` : ''}`;

    if (route === 'patch appointments/:id') {
        const appointment = data.appointments.find((a) => a.id === Number(id));
        const lead = data.leads.find((l) => l.id === appointment?.lead_id);

        if (!appointment || !lead) {
            return missing;
        }

        if (!canSee(user, lead)) {
            return forbidden;
        }

        if (!isOption(data.options.appointmentStatuses, input.status)) {
            return invalid('status', 'The selected status is invalid.');
        }

        appointment.status = String(input.status);

        return {
            ok: true,
            toast: { type: 'success', message: 'Appointment updated.' },
        };
    }

    const handler = {
        'patch leads/:id': updateLead,
        'patch leads/:id/stage': moveStage,
        'post leads/:id/activities': storeActivity,
    }[route];

    if (!handler) {
        return null;
    }

    const lead = data.leads.find((l) => l.id === Number(id));

    if (!lead) {
        return missing;
    }

    return canSee(user, lead)
        ? handler(data, user, lead, input, at)
        : forbidden;
}

const isOption = (options: { value: string }[], value: unknown): boolean =>
    options.some((option) => option.value === value);

/** UpdateLeadRequest and LeadController::update() */
function updateLead(
    data: Dealership,
    user: UserRow,
    lead: LeadRow,
    input: Change['data'],
    at: string,
): Outcome {
    if ('assigned_user_id' in input) {
        const to = input.assigned_user_id as number | null;

        if (to !== lead.assigned_user_id && user.role !== 'manager') {
            return forbidden;
        }

        lead.assigned_user_id = to;
    }

    if ('temperature' in input) {
        if (!isOption(data.options.temperatures, input.temperature)) {
            return invalid(
                'temperature',
                'The selected temperature is invalid.',
            );
        }

        lead.temperature = input.temperature as LeadRow['temperature'];
    }

    lead.updated_at = at;

    return { ok: true, toast: { type: 'success', message: 'Lead updated.' } };
}

/** MoveLeadStageRequest, MoveLeadToStage and LeadStageController::update() */
function moveStage(
    data: Dealership,
    user: UserRow,
    lead: LeadRow,
    input: Change['data'],
    at: string,
): Outcome {
    const to = data.options.stages.find((s) => s.value === input.stage);
    const from = data.options.stages.find((s) => s.value === lead.stage)!;
    const reason = text(input.lost_reason);

    if (!to) {
        return invalid('stage', 'The selected stage is invalid.');
    }

    if (to.value === 'lost' && !reason) {
        return invalid(
            'lost_reason',
            'The lost reason field is required when stage is lost.',
        );
    }

    const others = data.leads.filter((l) => l.stage === to.value && l !== lead);
    const last = Math.max(
        0,
        ...data.leads
            .filter((l) => l.stage === to.value)
            .map((l) => l.position),
    );
    const position = input.position == null ? last + 1 : Number(input.position);

    for (const other of others) {
        if (other.position >= position) {
            other.position++;
        }
    }

    const closed = to.value === 'won' || to.value === 'lost';

    lead.stage = to.value as LeadStage;
    lead.position = position;
    lead.closed_at = closed ? (lead.closed_at ?? at) : null;
    lead.lost_reason = to.value === 'lost' ? reason : null;
    lead.updated_at = at;

    if (from !== to) {
        logActivity(
            data,
            user,
            lead,
            'stage_change',
            `Moved from ${from.label} to ${to.label}.${reason ? ` Reason: ${reason}.` : ''}`,
            at,
            { from: from.value, to: to.value },
        );
    }

    return {
        ok: true,
        toast: {
            type: 'success',
            message:
                to.value === 'won'
                    ? 'Deal won. Nice work! 🎉'
                    : `Moved to ${to.label}.`,
        },
    };
}

/** StoreActivityRequest and LeadActivityController::store() */
function storeActivity(
    data: Dealership,
    user: UserRow,
    lead: LeadRow,
    input: Change['data'],
    at: string,
): Outcome {
    const body = text(input.body);

    if (
        input.type === 'stage_change' ||
        !isOption(data.options.activityTypes, input.type)
    ) {
        return invalid('type', 'The selected type is invalid.');
    }

    if (body.length < 2) {
        return invalid(
            'body',
            body
                ? 'The body field must be at least 2 characters.'
                : 'The body field is required.',
        );
    }

    logActivity(data, user, lead, input.type as ActivityType, body, at);

    return { ok: true };
}

/** LogActivity: reaching the customer is what takes a lead off the stale list. */
function logActivity(
    data: Dealership,
    user: UserRow,
    lead: LeadRow,
    type: ActivityType,
    body: string,
    at: string,
    meta: Record<string, unknown> | null = null,
): void {
    data.activities.push({
        id: Math.max(...data.activities.map((a) => a.id)) + 1,
        lead_id: lead.id,
        user_id: user.id,
        type,
        body,
        meta,
        occurred_at: at,
    });

    if (CONTACT.includes(type)) {
        lead.last_contacted_at = at;
        lead.updated_at = at;
    }
}
