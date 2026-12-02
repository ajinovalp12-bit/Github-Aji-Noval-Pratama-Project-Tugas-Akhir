<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PengaturanController extends Controller
{
    public function index(): Response
    {
        $user = Auth::user();

        $perusahaan = DB::table('pengaturan_perusahaan')
            ->where('id_pengaturan', 1)
            ->first();

        if (! $perusahaan) {
            $perusahaan = [
                'nama_perusahaan' => 'CV Cahaya Indo Proteksi',
                'alamat' => '',
                'nomor_telepon' => '',
                'email' => '',
                'deskripsi' => '',
            ];
        }

        return Inertia::render('admin/pengaturan/index', [
            'admin' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
            'perusahaan' => $perusahaan,
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $userId = Auth::id();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($userId),
            ],
        ]);

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'updated_at' => now(),
            ]);

        return back()->with('success', 'Profil admin berhasil diperbarui.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'current_password.current_password' => 'Password lama tidak sesuai.',
            'password.min' => 'Password baru minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password baru tidak cocok.',
        ]);

        DB::table('users')
            ->where('id', Auth::id())
            ->update([
                'password' => Hash::make($validated['password']),
                'updated_at' => now(),
            ]);

        return back()->with('success', 'Password berhasil diperbarui.');
    }

    public function updatePerusahaan(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama_perusahaan' => ['required', 'string', 'max:255'],
            'alamat' => ['nullable', 'string', 'max:2000'],
            'nomor_telepon' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:2000'],
        ]);

        $data = [
            ...$validated,
            'updated_at' => now(),
        ];

        $exists = DB::table('pengaturan_perusahaan')
            ->where('id_pengaturan', 1)
            ->exists();

        if ($exists) {
            DB::table('pengaturan_perusahaan')
                ->where('id_pengaturan', 1)
                ->update($data);
        } else {
            DB::table('pengaturan_perusahaan')->insert([
                'id_pengaturan' => 1,
                ...$data,
                'created_at' => now(),
            ]);
        }

        return back()->with('success', 'Informasi perusahaan berhasil diperbarui.');
    }
}
