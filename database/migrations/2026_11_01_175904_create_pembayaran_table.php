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
        Schema::create('pembayaran', function (Blueprint $table) {
            $table->id('id_pembayaran');

            $table->foreignId('id_pesanan')
                ->constrained('pesanan', 'id_pesanan')
                ->cascadeOnDelete();

            $table->string('kode_transaksi', 100)->nullable();
            $table->string('metode_pembayaran', 50);
            $table->decimal('jumlah_pembayaran', 12, 2);

            $table->string('status_pembayaran', 30)
                ->default('menunggu');

            $table->dateTime('waktu_pembayaran')->nullable();
            $table->string('referensi_gateway')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembayaran');
    }
};
