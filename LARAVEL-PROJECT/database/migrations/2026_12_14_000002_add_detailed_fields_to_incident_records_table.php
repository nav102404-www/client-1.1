<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('incident_records', function (Blueprint $table) {
            $table->string('incident_type_other', 100)->nullable()->after('incident_type');
            $table->string('location_municipality', 100)->default('')->after('respondent_name');
            $table->string('location_barangay', 100)->default('')->after('location_municipality');
            $table->string('location_sitio', 100)->default('')->after('location_purok');
            $table->string('priority', 20)->default('Medium')->after('resolution_status');
            $table->date('mediation_date')->nullable()->after('priority');
            $table->string('recorded_by', 100)->nullable()->after('mediation_date');

            $table->index('priority');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('incident_records', function (Blueprint $table) {
            $table->dropIndex(['priority']);
            $table->dropColumn([
                'incident_type_other',
                'location_municipality',
                'location_barangay',
                'location_sitio',
                'priority',
                'mediation_date',
                'recorded_by',
            ]);
        });
    }
};
