<?php

namespace Tests\Feature\Customer;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CartSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function buatProduk(): int
    {
        $waktu = now();

        $idKategori = DB::table('kategori_produk')->insertGetId([
            'nama_kategori' => 'APAR',
            'deskripsi' => 'Alat pemadam api ringan',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_kategori');

        return DB::table('produk')->insertGetId([
            'id_kategori' => $idKategori,
            'nama_produk' => 'APAR Powder 3 Kg',
            'kode_produk' => 'APAR-003',
            'deskripsi' => 'APAR Powder 3 Kg',
            'harga' => 350000,
            'stok' => 10,
            'gambar' => null,
            'status' => 'aktif',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_produk');
    }

    private function buatItemKeranjang(int $idPengguna, int $idProduk): int
    {
        $waktu = now();

        $idKeranjang = DB::table('keranjang')->insertGetId([
            'id_pengguna' => $idPengguna,
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_keranjang');

        return DB::table('detail_keranjang')->insertGetId([
            'id_keranjang' => $idKeranjang,
            'id_produk' => $idProduk,
            'id_jasa' => null,
            'jenis_item' => 'produk',
            'jumlah' => 1,
            'harga' => 350000,
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_detail_keranjang');
    }

    public function test_admin_tidak_bisa_membuka_keranjang_pelanggan(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $this->actingAs($admin)
            ->get(route('customer.keranjang.index'))
            ->assertForbidden();
    }

    public function test_admin_tidak_bisa_menambahkan_produk_ke_keranjang(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $idProduk = $this->buatProduk();

        $this->actingAs($admin)
            ->post(route('customer.keranjang.produk.tambah', $idProduk), [
                'jumlah' => 1,
            ])
            ->assertForbidden();

        $this->assertDatabaseCount('keranjang', 0);
        $this->assertDatabaseCount('detail_keranjang', 0);
    }

    public function test_pelanggan_tidak_bisa_mengubah_item_keranjang_pelanggan_lain(): void
    {
        $pemilik = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $pelangganLain = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $idProduk = $this->buatProduk();
        $idItem = $this->buatItemKeranjang($pemilik->id, $idProduk);

        $this->actingAs($pelangganLain)
            ->patch(route('customer.keranjang.update', $idItem), [
                'jumlah' => 5,
            ])
            ->assertNotFound();

        $this->assertDatabaseHas('detail_keranjang', [
            'id_detail_keranjang' => $idItem,
            'jumlah' => 1,
        ]);
    }

    public function test_pelanggan_tidak_bisa_menghapus_item_keranjang_pelanggan_lain(): void
    {
        $pemilik = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $pelangganLain = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $idProduk = $this->buatProduk();
        $idItem = $this->buatItemKeranjang($pemilik->id, $idProduk);

        $this->actingAs($pelangganLain)
            ->delete(route('customer.keranjang.destroy', $idItem))
            ->assertNotFound();

        $this->assertDatabaseHas('detail_keranjang', [
            'id_detail_keranjang' => $idItem,
            'id_produk' => $idProduk,
        ]);
    }
}
