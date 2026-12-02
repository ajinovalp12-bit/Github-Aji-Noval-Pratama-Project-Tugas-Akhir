<?php

namespace Tests\Feature\Customer;

use App\Models\User;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Mockery\MockInterface;
use RuntimeException;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    private function siapkanKeranjang(): array
    {
        $user = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $waktu = now();

        $idKategori = DB::table('kategori_produk')->insertGetId([
            'nama_kategori' => 'APAR',
            'deskripsi' => 'Alat pemadam api ringan',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_kategori');

        $idProduk = DB::table('produk')->insertGetId([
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

        $idJasa = DB::table('jasa')->insertGetId([
            'nama_jasa' => 'Jasa Refill APAR',
            'deskripsi' => 'Pengisian ulang APAR',
            'harga' => 150000,
            'satuan' => 'Unit',
            'gambar' => null,
            'status' => 'aktif',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_jasa');

        $idKeranjang = DB::table('keranjang')->insertGetId([
            'id_pengguna' => $user->id,
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ], 'id_keranjang');

        // Harga di keranjang sengaja berbeda.
        // Checkout seharusnya menggunakan harga terbaru dari database.
        DB::table('detail_keranjang')->insert([
            [
                'id_keranjang' => $idKeranjang,
                'id_produk' => $idProduk,
                'id_jasa' => null,
                'jenis_item' => 'produk',
                'jumlah' => 2,
                'harga' => 100000,
                'created_at' => $waktu,
                'updated_at' => $waktu,
            ],
            [
                'id_keranjang' => $idKeranjang,
                'id_produk' => null,
                'id_jasa' => $idJasa,
                'jenis_item' => 'jasa',
                'jumlah' => 1,
                'harga' => 50000,
                'created_at' => $waktu,
                'updated_at' => $waktu,
            ],
        ]);

        return [
            'user' => $user,
            'id_produk' => $idProduk,
            'id_jasa' => $idJasa,
            'id_keranjang' => $idKeranjang,
        ];
    }

    private function dataCheckout(): array
    {
        return [
            'alamat_penerima' => 'Jl. Merdeka No. 10, Jambi',
            'nomor_telepon' => '081234567890',
            'catatan' => 'Mohon dikemas dengan baik.',
        ];
    }

    public function test_checkout_berhasil_membuat_pesanan_dan_mengosongkan_keranjang(): void
    {
        $data = $this->siapkanKeranjang();

        $this->actingAs($data['user']);

        $parameterMidtrans = null;

        $this->mock(MidtransService::class, function (MockInterface $mock) use (&$parameterMidtrans) {
            $mock->shouldReceive('buatSnapToken')
                ->once()
                ->withArgs(function (array $parameter) use (&$parameterMidtrans) {
                    $parameterMidtrans = $parameter;

                    return true;
                })
                ->andReturn('TOKEN-TEST-CHECKOUT');
        });

        $response = $this
            ->from('/keranjang/checkout')
            ->post(route('customer.keranjang.checkout.store'), $this->dataCheckout());

        $snapUrl = 'https://app.sandbox.midtrans.com/snap/v2/vtweb/TOKEN-TEST-CHECKOUT';

        $response->assertRedirect($snapUrl);

        $this->assertNotNull($parameterMidtrans);

        // Total harus berasal dari harga database:
        // (350.000 x 2) + (150.000 x 1) = 850.000.
        $this->assertEquals(
            850000,
            $parameterMidtrans['transaction_details']['gross_amount']
        );

        $this->assertCount(2, $parameterMidtrans['item_details']);

        $this->assertDatabaseHas('pesanan', [
            'id_pengguna' => $data['user']->id,
            'total_harga' => 850000,
            'status_pesanan' => 'menunggu_pembayaran',
            'status_stok' => 'dikurangi',
        ]);

        $pesanan = DB::table('pesanan')
            ->where('id_pengguna', $data['user']->id)
            ->first();

        $this->assertDatabaseCount('detail_pesanan', 2);

        $this->assertDatabaseHas('detail_pesanan', [
            'id_pesanan' => $pesanan->id_pesanan,
            'id_produk' => $data['id_produk'],
            'nama_item' => 'APAR Powder 3 Kg',
            'jumlah' => 2,
            'harga' => 350000,
            'subtotal' => 700000,
        ]);

        $this->assertDatabaseHas('detail_pesanan', [
            'id_pesanan' => $pesanan->id_pesanan,
            'id_jasa' => $data['id_jasa'],
            'nama_item' => 'Jasa Refill APAR',
            'jumlah' => 1,
            'harga' => 150000,
            'subtotal' => 150000,
        ]);
        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $pesanan->id_pesanan,
            'metode_pembayaran' => 'Midtrans',
            'jumlah_pembayaran' => 850000,
            'status_pembayaran' => 'menunggu',
            'snap_token' => 'TOKEN-TEST-CHECKOUT',
            'snap_redirect_url' => $snapUrl,
        ]);

        // Stok produk berkurang dua unit.
        $this->assertDatabaseHas('produk', [
            'id_produk' => $data['id_produk'],
            'stok' => 8,
        ]);

        // Keranjang dikosongkan setelah Snap berhasil dibuat.
        $this->assertDatabaseMissing('detail_keranjang', [
            'id_keranjang' => $data['id_keranjang'],
        ]);

        $this->assertDatabaseHas('riwayat_status_pesanan', [
            'id_pesanan' => $pesanan->id_pesanan,
            'status_baru' => 'menunggu_pembayaran',
        ]);
    }

    public function test_checkout_gagal_dan_transaksi_dipastikan_batal_mengembalikan_stok(): void
    {
        $data = $this->siapkanKeranjang();

        $this->actingAs($data['user']);

        $this->mock(MidtransService::class, function (MockInterface $mock) {
            $mock->shouldReceive('buatSnapToken')
                ->once()
                ->andThrow(new RuntimeException('Snap gagal dibuat.'));

            $mock->shouldReceive('cekStatusTransaksi')
                ->once()
                ->andReturn([
                    'transaction_status' => 'cancel',
                ]);

            $mock->shouldNotReceive('batalkanTransaksi');
        });

        $response = $this
            ->from('/keranjang/checkout')
            ->post(route('customer.keranjang.checkout.store'), $this->dataCheckout());

        $response->assertRedirect('/keranjang/checkout');
        $response->assertSessionHas('error');

        $pesanan = DB::table('pesanan')
            ->where('id_pengguna', $data['user']->id)
            ->first();

        $this->assertNotNull($pesanan);

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $pesanan->id_pesanan,
            'status_pesanan' => 'dibatalkan',
            'status_stok' => 'dikembalikan',
        ]);

        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $pesanan->id_pesanan,
            'status_pembayaran' => 'gagal',
        ]);

        // Stok kembali ke jumlah semula.
        $this->assertDatabaseHas('produk', [
            'id_produk' => $data['id_produk'],
            'stok' => 10,
        ]);

        // Keranjang tidak dikosongkan jika checkout gagal.
        $this->assertDatabaseCount('detail_keranjang', 2);

        $this->assertDatabaseHas('riwayat_status_pesanan', [
            'id_pesanan' => $pesanan->id_pesanan,
            'status_baru' => 'dibatalkan',
        ]);
    }

    public function test_checkout_gagal_dengan_status_pending_meminta_pembatalan_midtrans(): void
    {
        $data = $this->siapkanKeranjang();

        $this->actingAs($data['user']);

        $this->mock(MidtransService::class, function (MockInterface $mock) {
            $mock->shouldReceive('buatSnapToken')
                ->once()
                ->andThrow(new RuntimeException('Gagal menyimpan Snap.'));

            $mock->shouldReceive('cekStatusTransaksi')
                ->once()
                ->andReturn([
                    'transaction_status' => 'pending',
                ]);

            $mock->shouldReceive('batalkanTransaksi')
                ->once()
                ->andReturn([
                    'transaction_status' => 'cancel',
                ]);
        });

        $response = $this
            ->from('/keranjang/checkout')
            ->post(route('customer.keranjang.checkout.store'), $this->dataCheckout());

        $response->assertRedirect('/keranjang/checkout');
        $response->assertSessionHas('error');

        $pesanan = DB::table('pesanan')
            ->where('id_pengguna', $data['user']->id)
            ->first();

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $pesanan->id_pesanan,
            'status_pesanan' => 'dibatalkan',
            'status_stok' => 'dikembalikan',
        ]);

        $this->assertDatabaseHas('produk', [
            'id_produk' => $data['id_produk'],
            'stok' => 10,
        ]);

        $this->assertDatabaseCount('detail_keranjang', 2);
    }

    public function test_checkout_gagal_dengan_status_midtrans_tidak_diketahui_tidak_mengembalikan_stok(): void
    {
        $data = $this->siapkanKeranjang();

        $this->actingAs($data['user']);

        $this->mock(MidtransService::class, function (MockInterface $mock) {
            $mock->shouldReceive('buatSnapToken')
                ->once()
                ->andThrow(new RuntimeException('Snap gagal dibuat.'));

            $mock->shouldReceive('cekStatusTransaksi')
                ->once()
                ->andThrow(new RuntimeException('Midtrans tidak dapat dihubungi.'));

            $mock->shouldNotReceive('batalkanTransaksi');
        });

        $response = $this
            ->from('/keranjang/checkout')
            ->post(route('customer.keranjang.checkout.store'), $this->dataCheckout());

        $response->assertRedirect('/keranjang/checkout');
        $response->assertSessionHas('error');

        $pesanan = DB::table('pesanan')
            ->where('id_pengguna', $data['user']->id)
            ->first();

        // Pesanan tetap menunggu karena status Midtrans belum pasti.
        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $pesanan->id_pesanan,
            'status_pesanan' => 'menunggu_pembayaran',
            'status_stok' => 'dikurangi',
        ]);

        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $pesanan->id_pesanan,
            'status_pembayaran' => 'menunggu',
        ]);

        // Stok tetap direservasi, tidak dikembalikan sembarangan.
        $this->assertDatabaseHas('produk', [
            'id_produk' => $data['id_produk'],
            'stok' => 8,
        ]);

        // Keranjang tetap tersedia untuk pemeriksaan.
        $this->assertDatabaseCount('detail_keranjang', 2);
    }
}
