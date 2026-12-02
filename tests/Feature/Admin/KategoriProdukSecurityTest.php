<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class KategoriProdukSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function buatKategori(): int
    {
        return DB::table('kategori_produk')->insertGetId([
            'nama_kategori' => 'Kategori Pengujian',
            'deskripsi' => 'Kategori untuk pengujian keamanan',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function buatProduk(int $idKategori): int
    {
        return DB::table('produk')->insertGetId([
            'id_kategori' => $idKategori,
            'nama_produk' => 'APAR Pengujian',
            'kode_produk' => 'APAR-TEST-001',
            'deskripsi' => 'Produk untuk pengujian',
            'harga' => 350000,
            'stok' => 10,
            'status' => 'aktif',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_kategori_yang_masih_digunakan_produk_tidak_bisa_dihapus(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $idKategori = $this->buatKategori();
        $this->buatProduk($idKategori);

        $this->actingAs($admin)
            ->from(route('admin.kategori.index'))
            ->delete(route('admin.kategori.destroy', $idKategori))
            ->assertRedirect(route('admin.kategori.index'));

        $this->assertDatabaseHas('kategori_produk', [
            'id_kategori' => $idKategori,
        ]);
    }

    public function test_produk_tetap_tersimpan_jika_penghapusan_kategori_ditolak(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $idKategori = $this->buatKategori();
        $idProduk = $this->buatProduk($idKategori);

        $this->actingAs($admin)
            ->delete(route('admin.kategori.destroy', $idKategori));

        $this->assertDatabaseHas('produk', [
            'id_produk' => $idProduk,
            'id_kategori' => $idKategori,
        ]);
    }

    public function test_admin_bisa_menghapus_kategori_tanpa_produk(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $idKategori = $this->buatKategori();

        $this->actingAs($admin)
            ->from(route('admin.kategori.index'))
            ->delete(route('admin.kategori.destroy', $idKategori))
            ->assertRedirect(route('admin.kategori.index'));

        $this->assertDatabaseMissing('kategori_produk', [
            'id_kategori' => $idKategori,
        ]);
    }
}
