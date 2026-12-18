<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('email_logs', function (Blueprint $table): void {
            $table->uuid('notification_id')->nullable()->after('id');
            $table->index(['notification_id', 'recipient']);
        });
    }

    public function down(): void
    {
        Schema::table('email_logs', function (Blueprint $table): void {
            $table->dropIndex(['notification_id', 'recipient']);
            $table->dropColumn('notification_id');
        });
    }
};
