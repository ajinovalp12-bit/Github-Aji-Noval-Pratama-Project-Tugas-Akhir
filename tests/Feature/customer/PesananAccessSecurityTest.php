<?php

namespace Tests\Feature\Customer;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PesananAccessSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function buatPesanan(): array
    {
        $pemilik = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $waktu = now();

        $idPesanan = DB::table('pesanan')->insertGetId([
            'id_pengguna' => $pemilik->id,
            'kode_pesanan' => 'CIP-ACCESS-001',
            'tanggal_pesanan' => $waktu,
            'total_harga' => 700000,
            'alamat_penerima' => 'Alamat pengujian',
            'nomor_telepon' => '081234567890',
            'status_pesanan' => 'menunggu_pembayaran',
            'status_stok' => 'dikurangi',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ]);

        DB::table('pembayaran')->insert([
            'id_pesanan' => $idPesanan,
            'kode_transaksi' => 'CIP-MT-ACCESS-001',
            'metode_pembayaran' => 'Midtrans',
            'jumlah_pembayaran' => 700000,
            'status_pembayaran' => 'menunggu',
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ]);

        return [
            'pemilik' => $pemilik,
            'id_pesanan' => $idPesanan,
        ];
    }

    public function test_admin_tidak_bisa_membuka_riwayat_pesanan_pelanggan(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $this->actingAs($admin)
            ->get(route('customer.pesanan.index'))
            ->assertForbidden();
    }

    public function test_admin_tidak_bisa_membuka_detail_pesanan_pelanggan(): void
    {
        $data = $this->buatPesanan();

        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $this->actingAs($admin)
            ->get(route('customer.pesanan.show', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertForbidden();
    }

    public function test_admin_tidak_bisa_membuka_invoice_pelanggan(): void
    {
        $data = $this->buatPesanan();

        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $this->actingAs($admin)
            ->get(route('customer.pesanan.invoice', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertForbidden();
    }

    public function test_admin_tidak_bisa_membatalkan_pesanan_pelanggan(): void
    {
        $data = $this->buatPesanan();

        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $this->actingAs($admin)
            ->post(route('customer.pesanan.batalkan', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertForbidden();

        $this->assertDatabaseHas('pesanan', [
            'id_pesanan' => $data['id_pesanan'],
            'status_pesanan' => 'menunggu_pembayaran',
        ]);
    }

    public function test_pelanggan_tidak_bisa_membuka_detail_pesanan_milik_orang_lain(): void
    {
        $data = $this->buatPesanan();

        $pelangganLain = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $this->actingAs($pelangganLain)
            ->get(route('customer.pesanan.show', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertNotFound();
    }

    public function test_pelanggan_tidak_bisa_membuka_invoice_milik_orang_lain(): void
    {
        $data = $this->buatPesanan();

        $pelangganLain = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $this->actingAs($pelangganLain)
            ->get(route('customer.pesanan.invoice', [
                'id' => $data['id_pesanan'],
            ]))
            ->assertNotFound();
    }
}
