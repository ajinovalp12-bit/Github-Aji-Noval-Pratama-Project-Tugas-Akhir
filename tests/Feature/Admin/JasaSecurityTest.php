<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class JasaSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function buatJasa(): int
    {
        return DB::table('jasa')->insertGetId([
            'nama_jasa' => 'Jasa Refill APAR Pengujian',
            'deskripsi' => 'Jasa untuk pengujian',
            'harga' => 150000,
            'satuan' => 'Unit',
            'gambar' => null,
            'status' => 'aktif',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function buatPesanan(int $idPengguna): int
    {
        return DB::table('pesanan')->insertGetId([
            'id_pengguna' => $idPengguna,
            'kode_pesanan' => 'CIP-JASA-TEST-001',
            'tanggal_pesanan' => now(),
            'total_harga' => 300000,
            'alamat_penerima' => 'Jl. Pengujian No. 1',
            'nomor_telepon' => '081234567890',
            'status_pesanan' => 'selesai',
            'status_stok' => 'tidak_berlaku',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_jasa_yang_sudah_masuk_pesanan_tidak_bisa_dihapus(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $idJasa = $this->buatJasa();
        $idPesanan = $this->buatPesanan($admin->id);

        DB::table('detail_pesanan')->insert([
            'id_pesanan' => $idPesanan,
            'id_jasa' => $idJasa,
            'jenis_item' => 'jasa',
            'nama_item' => 'Jasa Refill APAR Pengujian',
            'jumlah' => 2,
            'harga' => 150000,
            'subtotal' => 300000,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($admin)
            ->from(route('admin.jasa.index'))
            ->delete(route('admin.jasa.destroy', $idJasa))
            ->assertRedirect(route('admin.jasa.index'));

        $this->assertDatabaseHas('jasa', [
            'id_jasa' => $idJasa,
        ]);

        $this->assertDatabaseHas('detail_pesanan', [
            'id_pesanan' => $idPesanan,
            'id_jasa' => $idJasa,
        ]);
    }

    public function test_jasa_yang_belum_pernah_dipesan_bisa_dihapus(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $idJasa = $this->buatJasa();

        $this->actingAs($admin)
            ->from(route('admin.jasa.index'))
            ->delete(route('admin.jasa.destroy', $idJasa))
            ->assertRedirect(route('admin.jasa.index'));

        $this->assertDatabaseMissing('jasa', [
            'id_jasa' => $idJasa,
        ]);
    }

    public function test_jasa_tetap_tersimpan_jika_penghapusan_ditolak(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $idJasa = $this->buatJasa();
        $idPesanan = $this->buatPesanan($admin->id);

        DB::table('detail_pesanan')->insert([
            'id_pesanan' => $idPesanan,
            'id_jasa' => $idJasa,
            'jenis_item' => 'jasa',
            'nama_item' => 'Jasa Refill APAR Pengujian',
            'jumlah' => 1,
            'harga' => 150000,
            'subtotal' => 150000,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.jasa.destroy', $idJasa));

        $this->assertDatabaseHas('jasa', [
            'id_jasa' => $idJasa,
        ]);
    }
}
