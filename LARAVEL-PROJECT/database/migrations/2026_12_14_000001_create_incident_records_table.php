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
        Schema::create('incident_records', function (Blueprint $table) {
            $table->id();
            $table->string('case_number', 30)->unique();
            $table->string('incident_type', 50);
            $table->string('complainant_name', 100);
            $table->string('respondent_name', 100)->nullable();
            $table->string('location_purok', 100);
            $table->date('incident_date');
            $table->string('resolution_status', 30)->default('Pending');
            $table->text('narrative');
            $table->timestamps();

            $table->index('resolution_status');
            $table->index('incident_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('incident_records');
    }
};
