<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PembayaranSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function buatPesanan(int $idPengguna, string $kode): int
    {
        return DB::table('pesanan')->insertGetId([
            'id_pengguna' => $idPengguna,
            'kode_pesanan' => $kode,
            'tanggal_pesanan' => now(),
            'total_harga' => 300000,
            'alamat_penerima' => 'Jl. Pengujian No. 1',
            'nomor_telepon' => '081234567890',
            'status_pesanan' => 'menunggu_pembayaran',
            'status_stok' => 'dikurangi',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function buatPembayaran(int $idPesanan): int
    {
        return DB::table('pembayaran')->insertGetId([
            'id_pesanan' => $idPesanan,
            'kode_transaksi' => 'TRX-PEMBAYARAN-TEST',
            'metode_pembayaran' => 'Midtrans',
            'jumlah_pembayaran' => 300000,
            'status_pembayaran' => 'menunggu',
            'snap_token' => null,
            'snap_redirect_url' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_pesanan_yang_memiliki_pembayaran_tidak_bisa_dihapus_dari_database(): void
    {
        $pengguna = User::factory()->create();

        $idPesanan = $this->buatPesanan(
            $pengguna->id,
            'CIP-PEMBAYARAN-TEST-001'
        );

        $idPembayaran = $this->buatPembayaran($idPesanan);

        try {
            DB::table('pesanan')
                ->where('id_pesanan', $idPesanan)
                ->delete();

            $this->fail('Pesanan yang memiliki pembayaran seharusnya tidak bisa dihapus.');
        } catch (QueryException $e) {
            $this->assertDatabaseHas('pesanan', [
                'id_pesanan' => $idPesanan,
            ]);

            $this->assertDatabaseHas('pembayaran', [
                'id_pembayaran' => $idPembayaran,
                'id_pesanan' => $idPesanan,
            ]);
        }
    }

    public function test_penghapusan_pesanan_dengan_pembayaran_ditolak_oleh_halaman_admin(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $idPesanan = $this->buatPesanan(
            $admin->id,
            'CIP-PEMBAYARAN-TEST-002'
        );

        $idPembayaran = $this->buatPembayaran($idPesanan);

        $this->actingAs($admin)
            ->from(route('admin.pesanan.index'))
            ->delete(route('admin.pesanan.destroy', $idPesanan))
            ->assertRedirect(route('admin.pesanan.index'));

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $idPesanan,
        ]);

        $this->assertDatabaseHas('pembayaran', [
            'id_pembayaran' => $idPembayaran,
            'id_pesanan' => $idPesanan,
        ]);
    }

    public function test_pesanan_tanpa_pembayaran_bisa_dihapus_dari_database(): void
    {
        $pengguna = User::factory()->create();

        $idPesanan = $this->buatPesanan(
            $pengguna->id,
            'CIP-PEMBAYARAN-TEST-003'
        );

        DB::table('pesanan')
            ->where('id_pesanan', $idPesanan)
            ->delete();

        $this->assertDatabaseMissing('pesanan', [
            'id_pesanan' => $idPesanan,
        ]);
    }
}
