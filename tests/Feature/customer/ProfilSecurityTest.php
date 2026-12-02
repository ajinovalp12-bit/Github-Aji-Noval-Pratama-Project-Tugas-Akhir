<?php

namespace Tests\Feature\Customer;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfilSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_tidak_bisa_mengakses_profil_pelanggan(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $this->actingAs($admin)
            ->get(route('customer.profil.index'))
            ->assertForbidden();
    }

    public function test_admin_tidak_bisa_memperbarui_profil_pelanggan(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
        ]);

        $this->actingAs($admin)
            ->put(route('customer.profil.update'), [
                'name' => 'Nama Admin',
                'email' => $admin->email,
                'phone' => '081234567890',
            ])
            ->assertForbidden();
    }

    public function test_pelanggan_hanya_memperbarui_profil_miliknya_sendiri(): void
    {
        $pemilik = User::factory()->create([
            'role' => 'pelanggan',
            'name' => 'Pelanggan Pertama',
        ]);

        $pelangganLain = User::factory()->create([
            'role' => 'pelanggan',
            'name' => 'Pelanggan Kedua',
        ]);

        $this->actingAs($pemilik)
            ->put(route('customer.profil.update'), [
                'name' => 'Nama Baru',
                'email' => $pemilik->email,
                'phone' => '081234567890',
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame('Nama Baru', $pemilik->fresh()->name);
        $this->assertSame('Pelanggan Kedua', $pelangganLain->fresh()->name);
    }

    public function test_pelanggan_tidak_bisa_menggunakan_email_milik_pengguna_lain(): void
    {
        $pemilik = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $pelangganLain = User::factory()->create([
            'role' => 'pelanggan',
        ]);

        $this->actingAs($pemilik)
            ->put(route('customer.profil.update'), [
                'name' => 'Nama Baru',
                'email' => $pelangganLain->email,
                'phone' => '081234567890',
            ])
            ->assertSessionHasErrors('email');

        $this->assertSame($pemilik->email, $pemilik->fresh()->email);
    }
}
