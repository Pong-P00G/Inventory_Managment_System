<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stocks', function (Blueprint $table) {
            // Drop the foreign key that relies on the index
            $table->dropForeign(['product_id']);

            // Drop the unique index
            $table->dropUnique(['product_id', 'warehouse_id']);

            // Add the new column
            $table->foreignId('product_variant_id')->nullable()->after('product_id')->constrained()->onDelete('cascade');

            // Re-add the foreign key
            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');

            // Add the new unique constraint
            $table->unique(['product_id', 'product_variant_id', 'warehouse_id'], 'stocks_unique_variant_warehouse');
        });
    }

    public function down(): void
    {
        Schema::table('stocks', function (Blueprint $table) {
            $table->dropForeign(['product_variant_id']);
            $table->dropUnique('stocks_unique_variant_warehouse');

            // Drop the re-added FK to restore old state
            $table->dropForeign(['product_id']);

            $table->dropColumn('product_variant_id');

            // Restore old unique index
            $table->unique(['product_id', 'warehouse_id']);

            // Restore old FK
            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
        });
    }
};
