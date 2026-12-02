<?php

namespace Tests\Feature\Customer;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PesananItemSnapshotTest extends TestCase
{
    use RefreshDatabase;

    private function buatDataPesanan(bool $pakaiSnapshot = true): array
    {
        $pelanggan = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $waktu = now();

        $idKategori = DB::table('kategori_produk')->insertGetId([
            'nama_kategori' => 'APAR',
            'deskripsi' => 'Kategori pengujian',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_kategori');

        $idProduk = DB::table('produk')->insertGetId([
            'id_kategori' => $idKategori,
            'nama_produk' => 'Nama Produk Katalog',
            'kode_produk' => 'TEST-SNAPSHOT-001',
            'harga' => 350000,
            'stok' => 10,
            'status' => 'aktif',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_produk');

        $idJasa = DB::table('jasa')->insertGetId([
            'nama_jasa' => 'Nama Jasa Katalog',
            'deskripsi' => 'Jasa pengujian',
            'harga' => 150000,
            'status' => 'aktif',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_jasa');

        $idPesanan = DB::table('pesanan')->insertGetId([
            'id_pengguna' => $pelanggan->id,
            'kode_pesanan' => 'CIP-SNAPSHOT-001',
            'tanggal_pesanan' => $waktu,
            'total_harga' => 500000,
            'alamat_penerima' => 'Alamat pengujian',
            'nomor_telepon' => '081234567890',
            'status_pesanan' => 'menunggu_pembayaran',
            'status_stok' => 'dikurangi',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_pesanan');

        DB::table('detail_pesanan')->insert([
            [
                'id_pesanan' => $idPesanan,
                'id_produk' => $idProduk,
                'id_jasa' => null,
                'jenis_item' => 'produk',
                'nama_item' => $pakaiSnapshot
                    ? 'Nama Produk Saat Dibeli'
                    : null,
                'jumlah' => 1,
                'harga' => 350000,
                'subtotal' => 350000,
                'created_at' => $waktu,
                'updated_at' => $waktu,
            ],
            [
                'id_pesanan' => $idPesanan,
                'id_produk' => null,
                'id_jasa' => $idJasa,
                'jenis_item' => 'jasa',
                'nama_item' => $pakaiSnapshot
                    ? 'Nama Jasa Saat Dipesan'
                    : null,
                'jumlah' => 1,
                'harga' => 150000,
                'subtotal' => 150000,
                'created_at' => $waktu,
                'updated_at' => $waktu,
            ],
        ]);

        return [
            'pelanggan' => $pelanggan,
            'id_pesanan' => $idPesanan,
        ];
    }

    public function test_detail_pesanan_mengutamakan_nama_snapshot(): void
    {
        $data = $this->buatDataPesanan();

        $this->actingAs($data['pelanggan'])
            ->get(route('customer.pesanan.show', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/pesanan/show')
                ->has('detail', 2)
                ->where('detail.0.nama_produk', 'Nama Produk Saat Dibeli')
                ->where('detail.1.nama_jasa', 'Nama Jasa Saat Dipesan')
            );
    }

    public function test_invoice_mengutamakan_nama_snapshot(): void
    {
        $data = $this->buatDataPesanan();

        $this->actingAs($data['pelanggan'])
            ->get(route('customer.pesanan.invoice', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/pesanan/invoice')
                ->has('detail', 2)
                ->where('detail.0.nama_produk', 'Nama Produk Saat Dibeli')
                ->where('detail.1.nama_jasa', 'Nama Jasa Saat Dipesan')
            );
    }

    public function test_detail_pesanan_menggunakan_nama_katalog_jika_snapshot_kosong(): void
    {
        $data = $this->buatDataPesanan(false);

        $this->actingAs($data['pelanggan'])
            ->get(route('customer.pesanan.show', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/pesanan/show')
                ->has('detail', 2)
                ->where('detail.0.nama_produk', 'Nama Produk Katalog')
                ->where('detail.1.nama_jasa', 'Nama Jasa Katalog')
            );
    }

    public function test_invoice_menggunakan_nama_katalog_jika_snapshot_kosong(): void
    {
        $data = $this->buatDataPesanan(false);

        $this->actingAs($data['pelanggan'])
            ->get(route('customer.pesanan.invoice', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/pesanan/invoice')
                ->has('detail', 2)
                ->where('detail.0.nama_produk', 'Nama Produk Katalog')
                ->where('detail.1.nama_jasa', 'Nama Jasa Katalog')
            );
    }
}
