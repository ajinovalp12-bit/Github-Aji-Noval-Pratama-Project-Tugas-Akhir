<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('keranjang', function (Blueprint $table) {
            $table->id('id_keranjang');
            $table->foreignId('id_pengguna')
                ->unique()
                ->constrained('users')
                ->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('detail_keranjang', function (Blueprint $table) {
            $table->id('id_detail_keranjang');

            $table->foreignId('id_keranjang')
                ->constrained('keranjang', 'id_keranjang')
                ->cascadeOnDelete();

            $table->foreignId('id_produk')
                ->nullable()
                ->constrained('produk', 'id_produk')
                ->nullOnDelete();

            $table->foreignId('id_jasa')
                ->nullable()
                ->constrained('jasa', 'id_jasa')
                ->nullOnDelete();

            $table->enum('jenis_item', ['produk', 'jasa']);
            $table->unsignedInteger('jumlah')->default(1);
            $table->decimal('harga', 12, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('detail_keranjang');
        Schema::dropIfExists('keranjang');
    }
};
