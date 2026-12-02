<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class MidtransNotificationTest extends TestCase
{
    use RefreshDatabase;

    private string $serverKey = 'SB-Mid-server-test';

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'midtrans.server_key' => $this->serverKey,
            'midtrans.is_production' => false,
            'midtrans.is_sanitized' => true,
            'midtrans.is_3ds' => true,
        ]);
    }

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

        $kodePesanan = 'CIP-TEST-001';
        $kodeTransaksi = 'CIP-MT-TEST-001';
        $total = 350000 * $jumlah;

        $idPesanan = DB::table('pesanan')->insertGetId([
            'id_pengguna' => $user->id,
            'kode_pesanan' => $kodePesanan,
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

    private function kirimNotifikasi(
        array $transaksi,
        string $status,
        string $fraudStatus = 'accept'
    ) {
        $statusCode = '200';
        $grossAmount = number_format(
            $transaksi['total'],
            2,
            '.',
            ''
        );

        $signature = hash(
            'sha512',
            $transaksi['kode_transaksi']
                .$statusCode
                .$grossAmount
                .$this->serverKey
        );

        return $this->postJson(route('midtrans.notifikasi'), [
            'order_id' => $transaksi['kode_transaksi'],
            'status_code' => $statusCode,
            'gross_amount' => $grossAmount,
            'signature_key' => $signature,
            'transaction_status' => $status,
            'fraud_status' => $fraudStatus,
            'payment_type' => 'bank_transfer',
            'transaction_id' => 'MIDTRANS-TEST-001',
        ]);
    }

    public function test_pembayaran_berhasil_mengubah_pesanan_menjadi_diproses(): void
    {
        $transaksi = $this->buatTransaksi();

        $this->kirimNotifikasi($transaksi, 'settlement')
            ->assertOk();

        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pembayaran' => 'berhasil',
        ]);

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pesanan' => 'diproses',
        ]);

        $this->assertDatabaseHas('riwayat_status_pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_baru' => 'diproses',
        ]);
    }

    public function test_pembayaran_gagal_membatalkan_pesanan_dan_mengembalikan_stok(): void
    {
        $transaksi = $this->buatTransaksi();

        $this->kirimNotifikasi($transaksi, 'failure')
            ->assertOk();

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
    }

    public function test_pembayaran_kedaluwarsa_mengembalikan_stok(): void
    {
        $transaksi = $this->buatTransaksi();

        $this->kirimNotifikasi($transaksi, 'expire')
            ->assertOk();

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pesanan' => 'dibatalkan',
            'status_stok' => 'dikembalikan',
        ]);

        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pembayaran' => 'kedaluwarsa',
        ]);

        $this->assertDatabaseHas('produk', [
            'id_produk' => $transaksi['id_produk'],
            'stok' => $transaksi['stok_awal'] + $transaksi['jumlah'],
        ]);
    }

    public function test_notifikasi_gagal_berulang_tidak_mengembalikan_stok_dua_kali(): void
    {
        $transaksi = $this->buatTransaksi();

        $this->kirimNotifikasi($transaksi, 'failure')
            ->assertOk();

        $this->kirimNotifikasi($transaksi, 'failure')
            ->assertOk();

        $this->assertDatabaseHas('produk', [
            'id_produk' => $transaksi['id_produk'],
            'stok' => $transaksi['stok_awal'] + $transaksi['jumlah'],
        ]);
    }

    public function test_pembayaran_berhasil_setelah_pesanan_dibatalkan_perlu_penanganan(): void
    {
        $transaksi = $this->buatTransaksi(
            statusPesanan: 'dibatalkan',
            statusPembayaran: 'gagal',
            statusStok: 'dikembalikan'
        );

        $this->kirimNotifikasi($transaksi, 'settlement')
            ->assertOk();

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pesanan' => 'perlu_penanganan',
        ]);

        $this->assertDatabaseHas('pembayaran', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pembayaran' => 'berhasil',
        ]);
    }

    public function test_pembayaran_pending_tidak_mengubah_status_pesanan(): void
    {
        $transaksi = $this->buatTransaksi();

        $this->kirimNotifikasi(
            $transaksi,
            'pending'
        )->assertOk();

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
    }

    public function test_signature_tidak_valid_ditolak_jika_verifikasi_api_gagal(): void
    {
        $this->mock(MidtransService::class, function ($mock) {
            $mock->shouldReceive('cekStatusTransaksi')
                ->once()
                ->with('CIP-MT-INVALID')
                ->andThrow(new \RuntimeException('Verifikasi API gagal.'));
        });

        $response = $this->postJson(route('midtrans.notifikasi'), [
            'order_id' => 'CIP-MT-INVALID',
            'status_code' => '200',
            'gross_amount' => '700000.00',
            'signature_key' => 'signature-tidak-valid',
            'transaction_status' => 'settlement',
            'fraud_status' => 'accept',
        ]);

        $response->assertStatus(502)
            ->assertJson([
                'message' => 'Verifikasi transaksi ke Midtrans gagal.',
            ]);
    }

    public function test_nominal_transaksi_tidak_cocok_ditolak(): void
    {
        $transaksi = $this->buatTransaksi();

        $grossAmount = number_format(
            $transaksi['total'] + 100000,
            2,
            '.',
            ''
        );

        $signature = hash(
            'sha512',
            $transaksi['kode_transaksi']
                .'200'
                .$grossAmount
                .$this->serverKey
        );

        $this->kirimNotifikasiDenganNominal(
            $transaksi,
            $grossAmount,
            $signature
        )->assertStatus(422);

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $transaksi['id_pesanan'],
            'status_pesanan' => 'menunggu_pembayaran',
            'status_stok' => 'dikurangi',
        ]);
    }

    private function kirimNotifikasiDenganNominal(
        array $transaksi,
        string $grossAmount,
        string $signature
    ) {
        return $this->postJson(route('midtrans.notifikasi'), [
            'order_id' => $transaksi['kode_transaksi'],
            'status_code' => '200',
            'gross_amount' => $grossAmount,
            'signature_key' => $signature,
            'transaction_status' => 'settlement',
            'fraud_status' => 'accept',
        ]);
    }
}
