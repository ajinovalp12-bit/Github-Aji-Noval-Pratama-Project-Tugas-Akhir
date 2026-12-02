<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ProdukSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function buatKategori(): int
    {
        return DB::table('kategori_produk')->insertGetId([
            'nama_kategori' => 'Kategori Pengujian',
            'deskripsi' => 'Kategori untuk pengujian produk',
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
            'gambar' => null,
            'status' => 'aktif',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_produk_yang_sudah_masuk_pesanan_tidak_bisa_dihapus(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $idKategori = $this->buatKategori();
        $idProduk = $this->buatProduk($idKategori);

        $idPesanan = DB::table('pesanan')->insertGetId([
            'id_pengguna' => $admin->id,
            'kode_pesanan' => 'CIP-TEST-001',
            'tanggal_pesanan' => now(),
            'total_harga' => 700000,
            'alamat_penerima' => 'Jl. Pengujian No. 1',
            'nomor_telepon' => '081234567890',
            'status_pesanan' => 'selesai',
            'status_stok' => 'dikurangi',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('detail_pesanan')->insert([
            'id_pesanan' => $idPesanan,
            'id_produk' => $idProduk,
            'jenis_item' => 'produk',
            'nama_item' => 'APAR Pengujian',
            'jumlah' => 2,
            'harga' => 350000,
            'subtotal' => 700000,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($admin)
            ->from(route('admin.produk.index'))
            ->delete(route('admin.produk.destroy', $idProduk))
            ->assertRedirect(route('admin.produk.index'));

        $this->assertDatabaseHas('produk', [
            'id_produk' => $idProduk,
        ]);

        $this->assertDatabaseHas('detail_pesanan', [
            'id_pesanan' => $idPesanan,
            'id_produk' => $idProduk,
        ]);
    }

    public function test_produk_yang_belum_pernah_dipesan_bisa_dihapus(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $idKategori = $this->buatKategori();
        $idProduk = $this->buatProduk($idKategori);

        $this->actingAs($admin)
            ->from(route('admin.produk.index'))
            ->delete(route('admin.produk.destroy', $idProduk))
            ->assertRedirect(route('admin.produk.index'));

        $this->assertDatabaseMissing('produk', [
            'id_produk' => $idProduk,
        ]);
    }

    public function test_kode_produk_lebih_dari_50_karakter_ditolak_saat_tambah(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $idKategori = $this->buatKategori();

        $response = $this->actingAs($admin)
            ->from(route('admin.produk.index'))
            ->post(route('admin.produk.store'), [
                'id_kategori' => $idKategori,
                'nama_produk' => 'Produk Pengujian',
                'kode_produk' => str_repeat('A', 51),
                'deskripsi' => 'Produk untuk pengujian',
                'harga' => 350000,
                'stok' => 10,
                'status' => 'aktif',
            ]);

        $response->assertRedirect(route('admin.produk.index'));
        $response->assertSessionHasErrors('kode_produk');

        $this->assertDatabaseMissing('produk', [
            'nama_produk' => 'Produk Pengujian',
        ]);
    }

    public function test_kode_produk_lebih_dari_50_karakter_ditolak_saat_edit(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $idKategori = $this->buatKategori();
        $idProduk = $this->buatProduk($idKategori);

        $response = $this->actingAs($admin)
            ->from(route('admin.produk.index'))
            ->put(route('admin.produk.update', $idProduk), [
                'id_kategori' => $idKategori,
                'nama_produk' => 'APAR Pengujian',
                'kode_produk' => str_repeat('B', 51),
                'deskripsi' => 'Produk untuk pengujian',
                'harga' => 350000,
                'stok' => 10,
                'status' => 'aktif',
            ]);

        $response->assertRedirect(route('admin.produk.index'));
        $response->assertSessionHasErrors('kode_produk');

        $this->assertDatabaseHas('produk', [
            'id_produk' => $idProduk,
            'kode_produk' => 'APAR-TEST-001',
        ]);
    }
}
