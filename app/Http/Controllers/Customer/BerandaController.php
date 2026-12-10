<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BerandaController extends Controller
{
    public function index(): Response|RedirectResponse
    {
        $user = request()->user();

        if ($user && $user->role === 'admin') {
            return redirect()->route('admin.dashboard');
        }

        $perusahaan = DB::table('pengaturan_perusahaan')
            ->where('id_pengaturan', 1)
            ->first();

        if (! $perusahaan) {
            $perusahaan = [
                'nama_perusahaan' => 'CV Cahaya Indo Proteksi',
                'alamat' => null,
                'nomor_telepon' => null,
                'email' => null,
                'deskripsi' => 'Penyedia perlengkapan keselamatan dan layanan proteksi kebakaran.',
            ];
        }

        $produk = DB::table('produk')
            ->leftJoin(
                'kategori_produk',
                'produk.id_kategori',
                '=',
                'kategori_produk.id_kategori'
            )
            ->where('produk.status', 'aktif')
            ->select(
                'produk.id_produk',
                'produk.nama_produk',
                'produk.kode_produk',
                'produk.deskripsi',
                'produk.harga',
                'produk.stok',
                'produk.gambar',
                'kategori_produk.nama_kategori'
            )
            ->orderByDesc('produk.created_at')
            ->limit(8)
            ->get()
            ->map(function ($item) {
                $item->gambar_url = $item->gambar
                    ? asset('storage/'.$item->gambar)
                    : null;

                return $item;
            });

        $jasa = DB::table('jasa')
            ->where('status', 'aktif')
            ->select(
                'id_jasa',
                'nama_jasa',
                'deskripsi',
                'harga',
                'satuan',
                'gambar'
            )
            ->orderByDesc('created_at')
            ->limit(6)
            ->get()
            ->map(function ($item) {
                $item->gambar_url = $item->gambar
                    ? asset('storage/'.$item->gambar)
                    : null;

                return $item;
            });

        return Inertia::render('customer/dashboard', [
            'perusahaan' => $perusahaan,
            'produk' => $produk,
            'jasa' => $jasa,
        ]);
    }

    public function tentang(): Response
    {
        $perusahaan = DB::table('pengaturan_perusahaan')
            ->where('id_pengaturan', 1)
            ->first();

        if (! $perusahaan) {
            $perusahaan = [
                'nama_perusahaan' => 'CV Cahaya Indo Proteksi',
                'alamat' => null,
                'nomor_telepon' => null,
                'email' => null,
                'deskripsi' => 'Penyedia perlengkapan keselamatan dan layanan proteksi kebakaran.',
            ];
        }

        return Inertia::render('customer/tentang', [
            'perusahaan' => $perusahaan,
        ]);
    }
}
