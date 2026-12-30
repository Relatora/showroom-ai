<?php

namespace App\Console\Commands;

use App\Models\Activity;
use App\Models\Appointment;
use App\Models\Chunk;
use App\Models\Customer;
use App\Models\Document;
use App\Models\Lead;
use App\Models\User;
use App\Models\Vehicle;
use App\Support\CrmOptions;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;

/**
 * Writes the seeded dealership to a JSON file for the guided demo, which runs in the browser
 * with no server behind it (ADR-006). Rows are exported as the API resources would show them,
 * minus anything that depends on who is asking or what time it is. The demo works those out.
 */
class ExportDemo extends Command
{
    protected $signature = 'showroom:demo-export {path=resources/js/demo/data/dealership.json}';

    protected $description = 'Export the seeded dealership for the guided demo';

    public function handle(): int
    {
        $data = [
            // Every date in the file is moved forward by the days between this and today.
            'exported_at' => now()->toIso8601String(),
            'options' => CrmOptions::all(),
            'categories' => Document::CATEGORIES,
            'users' => User::orderBy('id')->get()->map(fn (User $u) => [
                ...$u->only(['id', 'name', 'email', 'title']),
                'role' => $u->role->value,
            ]),
            'customers' => Customer::orderBy('id')->get()->map(fn (Customer $c) => [
                ...$c->only(['id', 'first_name', 'last_name', 'email', 'phone', 'city', 'province', 'preferred_contact']),
                'customer_since' => $c->created_at?->toIso8601String(),
            ]),
            'vehicles' => Vehicle::orderBy('id')->get()->map(fn (Vehicle $v) => [
                ...$v->only(['id', 'title', 'stock_number', 'vin', 'year', 'make', 'model', 'trim', 'seats', 'exterior_color', 'exterior_hex', 'interior_color', 'km', 'price', 'towing_lb', 'range_km', 'features', 'description']),
                'body_style' => $v->body_style->value,
                'powertrain' => $v->powertrain->value,
                'drivetrain' => $v->drivetrain->value,
                'drivetrain_label' => $v->drivetrain->label(),
                'condition' => $v->condition->value,
                'status' => $v->status->value,
                'fuel_l_per_100km' => $v->fuel_l_per_100km !== null ? (float) $v->fuel_l_per_100km : null,
                'arrived_on' => $v->arrived_on->toDateString(),
            ]),
            'leads' => Lead::orderBy('id')->get()->map(fn (Lead $l) => [
                ...$l->only(['id', 'customer_id', 'assigned_user_id', 'vehicle_id', 'budget_max', 'interest', 'trade_in', 'position', 'lost_reason']),
                'source' => $l->source->value,
                'stage' => $l->stage->value,
                'temperature' => $l->temperature->value,
                ...$this->dates($l, ['last_contacted_at', 'next_follow_up_at', 'closed_at', 'created_at', 'updated_at']),
            ]),
            'activities' => Activity::orderBy('id')->get()->map(fn (Activity $a) => [
                ...$a->only(['id', 'lead_id', 'user_id', 'body', 'meta']),
                'type' => $a->type->value,
                ...$this->dates($a, ['occurred_at']),
            ]),
            'appointments' => Appointment::orderBy('id')->get()->map(fn (Appointment $a) => [
                ...$a->only(['id', 'lead_id', 'user_id', 'vehicle_id', 'notes']),
                'type' => $a->type->value,
                'status' => $a->status->value,
                ...$this->dates($a, ['starts_at', 'ends_at']),
            ]),
            'documents' => Document::orderBy('title')->with('uploader:id,name')->get()->map(fn (Document $d) => [
                ...$d->only(['id', 'title', 'category', 'original_name', 'size_bytes', 'status', 'error', 'chunks_count']),
                'uploaded_by' => $d->uploader?->name,
                ...$this->dates($d, ['indexed_at', 'created_at']),
                'chunks' => $d->chunks()->get()->map(fn (Chunk $c) => $c->only(['id', 'position', 'heading', 'content', 'token_estimate'])),
            ]),
        ];

        $path = base_path((string) $this->argument('path'));
        @mkdir(dirname($path), recursive: true);
        file_put_contents($path, json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)."\n");

        $this->info(sprintf('%d leads, %d vehicles, %d documents -> %s', count($data['leads']), count($data['vehicles']), count($data['documents']), $path));

        return self::SUCCESS;
    }

    /**
     * @param  list<string>  $columns
     * @return array<string, string|null>
     */
    private function dates(Model $model, array $columns): array
    {
        $dates = [];

        foreach ($columns as $column) {
            $dates[$column] = $model->getAttribute($column)?->toIso8601String();
        }

        return $dates;
    }
}
