<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 20)->default('officer')->after('email');
            $table->string('position_title', 80)->nullable()->after('role');
            $table->timestamp('last_login_at')->nullable()->after('remember_token');
            $table->string('last_login_ip', 45)->nullable()->after('last_login_at');

            $table->index('role');
        });

        Schema::table('incident_records', function (Blueprint $table) {
            $table->longText('narrative')->change();
            $table->text('contact_number')->nullable()->after('respondent_name');
            $table->string('integrity_hash', 64)->nullable()->after('narrative');
            $table->foreignId('created_by_user_id')
                ->nullable()
                ->after('recorded_by')
                ->constrained('users')
                ->nullOnDelete();
        });

        Schema::create('security_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('actor_name', 100);
            $table->string('actor_role', 30)->default('guest');
            $table->string('event_type', 50);
            $table->string('target_reference', 80)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->text('details')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('event_type');
            $table->index('created_at');
        });

        // Encrypt any existing plaintext narrative rows in place and compute HMAC-SHA256 seals
        $existingRecords = DB::table('incident_records')->get();
        foreach ($existingRecords as $row) {
            $rawNarrative = (string) $row->narrative;
            $plainNarrative = $rawNarrative;
            $alreadyEncrypted = false;

            try {
                $plainNarrative = Crypt::decryptString($rawNarrative);
                $alreadyEncrypted = true;
            } catch (\Throwable) {
                $alreadyEncrypted = false;
            }

            $encryptedNarrative = $alreadyEncrypted ? $rawNarrative : Crypt::encryptString($plainNarrative);
            $canonical = implode('|', [
                (string) $row->case_number,
                (string) $row->incident_type,
                (string) ($row->incident_type_other ?? ''),
                (string) $row->complainant_name,
                (string) ($row->respondent_name ?? ''),
                (string) ($row->location_municipality ?? ''),
                (string) ($row->location_barangay ?? ''),
                (string) ($row->location_purok ?? ''),
                (string) ($row->location_sitio ?? ''),
                substr((string) $row->incident_date, 0, 10),
                $plainNarrative,
            ]);

            DB::table('incident_records')
                ->where('id', $row->id)
                ->update([
                    'narrative' => $encryptedNarrative,
                    'integrity_hash' => hash_hmac('sha256', $canonical, (string) config('app.key')),
                ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('security_audit_logs');

        Schema::table('incident_records', function (Blueprint $table) {
            $table->dropConstrainedForeignId('created_by_user_id');
            $table->dropColumn(['contact_number', 'integrity_hash']);
            $table->text('narrative')->change();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
            $table->dropColumn(['role', 'position_title', 'last_login_at', 'last_login_ip']);
        });
    }
};
