<?php

namespace Tests\Feature\Customer;

use App\Models\User;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Mockery\MockInterface;
use Tests\TestCase;
use RuntimeException;

class PesananCancellationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Membuat data pesanan dan pembayaran untuk pengujian.
     */
    private function buatTransaksi(
        string $statusPesanan = 'menunggu_pembayaran',
        string $statusPembayaran = 'menunggu',
        string $statusStok = 'dikurangi',
        int $stokAwal = 10,
        int $jumlah = 2
    ): array {
        $user = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $idKategori = DB::table('kategori_produk')->insertGetId([
            'nama_kategori' => 'APAR',
            'deskripsi' => 'Kategori alat pemadam api',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $idProduk = DB::table('produk')->insertGetId([
            'id_kategori' => $idKategori,
            'nama_produk' => 'APAR Powder 3 Kg',
            'kode_produk' => 'APAR-TEST-001',
            'harga' => 350000,
            'stok' => $stokAwal,
            'status' => 'aktif',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $kodeTransaksi = 'CIP-MT-TEST-001';
        $total = 350000 * $jumlah;

        $idPesanan = DB::table('pesanan')->insertGetId([
            'id_pengguna' => $user->id,
            'kode_pesanan' => 'CIP-TEST-001',
            'tanggal_pesanan' => now(),
            'total_harga' => $total,
            'alamat_penerima' => 'Alamat pengujian',
            'nomor_telepon' => '081234567890',
            'status_pesanan' => $statusPesanan,
            'status_stok' => $statusStok,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('detail_pesanan')->insert([
            'id_pesanan' => $idPesanan,
            'id_produk' => $idProduk,
            'jenis_item' => 'produk',
            'jumlah' => $jumlah,
            'harga' => 350000,
            'subtotal' => $total,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('pembayaran')->insert([
            'id_pesanan' => $idPesanan,
            'kode_transaksi' => $kodeTransaksi,
            'metode_pembayaran' => 'Midtrans',
            'jumlah_pembayaran' => $total,
            'status_pembayaran' => $statusPembayaran,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return [
            'user' => $user,
            'id_produk' => $idProduk,
            'id_pesanan' => $idPesanan,
            'kode_transaksi' => $kodeTransaksi,
            'total' => $total,
            'stok_awal' => $stokAwal,
            'jumlah' => $jumlah,
        ];
    }

    /**
     * Membuat respons pembatalan dari Midtrans.
     */
    private function responsMidtrans(array $transaksi): array
    {
        return [
            'order_id' => $transaksi['kode_transaksi'],
            'gross_amount' => number_format(
                $transaksi['total'],
                2,
                '.',
                ''
            ),
            'transaction_status' => 'cancel',
        ];
    }

    /**
     * Pelanggan tidak boleh membatalkan pesanan milik orang lain.
     */
    public function test_pelanggan_tidak_dapat_membatalkan_pesanan_milik_orang_lain(): void
    {
        $transaksi = $this->buatTransaksi();

        $pelangganLain = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $this->actingAs($pelangganLain)
            ->from('/riwayat-pesanan')
            ->post(route('customer.pesanan.batalkan', [
                'id' => $transaksi['id_pesanan'],
            ]))
            ->assertNotFound();

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pesanan' => 'menunggu_pembayaran',
            'status_stok' => 'dikurangi',
        ]);

        $this->assertDatabaseHas('produk', [
            'id_produk' => $transaksi['id_produk'],
            'stok' => $transaksi['stok_awal'],
        ]);
    }

    /**
     * Pesanan yang sudah dibayar tidak boleh dibatalkan pelanggan.
     */
    public function test_pesanan_yang_sudah_dibayar_tidak_dapat_dibatalkan(): void
    {
        $transaksi = $this->buatTransaksi(
            statusPesanan: 'diproses',
            statusPembayaran: 'berhasil'
        );

        $this->actingAs($transaksi['user'])
            ->from('/riwayat-pesanan/' . $transaksi['id_pesanan'])
            ->post(route('customer.pesanan.batalkan', [
                'id' => $transaksi['id_pesanan'],
            ]))
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pesanan' => 'diproses',
            'status_stok' => 'dikurangi',
        ]);

        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pembayaran' => 'berhasil',
        ]);

        $this->assertDatabaseHas('produk', [
            'id_produk' => $transaksi['id_produk'],
            'stok' => $transaksi['stok_awal'],
        ]);
    }

    /**
     * Pembatalan berhasil dan stok hanya dikembalikan satu kali.
     */
    public function test_pembatalan_berhasil_mengembalikan_stok_tepat_satu_kali(): void
    {
        $transaksi = $this->buatTransaksi();

        $this->mock(MidtransService::class, function (
            MockInterface $mock
        ) use ($transaksi) {
            $mock->shouldReceive('batalkanTransaksi')
                ->once()
                ->with($transaksi['kode_transaksi'])
                ->andReturn($this->responsMidtrans($transaksi));
        });

        $url = route('customer.pesanan.batalkan', [
            'id' => $transaksi['id_pesanan'],
        ]);

        // Pembatalan pertama.
        $this->actingAs($transaksi['user'])
            ->from('/riwayat-pesanan/' . $transaksi['id_pesanan'])
            ->post($url)
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pesanan' => 'dibatalkan',
            'status_stok' => 'dikembalikan',
        ]);

        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pembayaran' => 'gagal',
        ]);

        $this->assertDatabaseHas('produk', [
            'id_produk' => $transaksi['id_produk'],
            'stok' => $transaksi['stok_awal'] + $transaksi['jumlah'],
        ]);

        // Pembatalan kedua tidak boleh mengembalikan stok lagi.
        $this->from('/riwayat-pesanan/' . $transaksi['id_pesanan'])
            ->post($url)
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('produk', [
            'id_produk' => $transaksi['id_produk'],
            'stok' => $transaksi['stok_awal'] + $transaksi['jumlah'],
        ]);

        // Pastikan riwayat pembatalan hanya tercatat satu kali.
        $this->assertSame(
            1,
            DB::table('riwayat_status_pesanan')
                ->where('id_pesanan', $transaksi['id_pesanan'])
                ->where('status_baru', 'dibatalkan')
                ->count()
        );
    }

    /**
     * Kegagalan koneksi Midtrans tidak boleh mengubah data pesanan dan stok.
     */
    public function test_kegagalan_koneksi_midtrans_tidak_mengubah_pesanan_dan_stok(): void
    {
        $transaksi = $this->buatTransaksi();

        $this->mock(MidtransService::class, function (
            MockInterface $mock
        ) use ($transaksi) {
            $mock->shouldReceive('batalkanTransaksi')
                ->once()
                ->with($transaksi['kode_transaksi'])
                ->andThrow(
                    new RuntimeException('Koneksi Midtrans gagal.')
                );
        });

        $this->actingAs($transaksi['user'])
            ->from('/riwayat-pesanan/' . $transaksi['id_pesanan'])
            ->post(route('customer.pesanan.batalkan', [
                'id' => $transaksi['id_pesanan'],
            ]))
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pesanan' => 'menunggu_pembayaran',
            'status_stok' => 'dikurangi',
        ]);

        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pembayaran' => 'menunggu',
        ]);

        $this->assertDatabaseHas('produk', [
            'id_produk' => $transaksi['id_produk'],
            'stok' => $transaksi['stok_awal'],
        ]);

        $this->assertDatabaseMissing('riwayat_status_pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_baru' => 'dibatalkan',
        ]);
    }
}
