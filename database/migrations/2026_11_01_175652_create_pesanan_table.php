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
        Schema::create('pesanan', function (Blueprint $table) {
            $table->id('id_pesanan');

            $table->foreignId('id_pengguna')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->string('kode_pesanan', 50)->unique();
            $table->dateTime('tanggal_pesanan');
            $table->decimal('total_harga', 12, 2);
            $table->text('alamat_penerima')->nullable();
            $table->string('nomor_telepon', 20);
            $table->text('catatan')->nullable();

            $table->string('status_pesanan', 30)
                ->default('menunggu_pembayaran');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pesanan');
    }
};
