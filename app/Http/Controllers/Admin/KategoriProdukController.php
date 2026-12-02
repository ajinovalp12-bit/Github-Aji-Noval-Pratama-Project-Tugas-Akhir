<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\KategoriProduk;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class KategoriProdukController extends Controller
{
    // Menampilkan semua kategori
    public function index(): Response
    {
        $kategori = KategoriProduk::latest()->get();

        return Inertia::render('admin/kategori/index', [
            'kategori' => $kategori,
        ]);
    }

    // Menyimpan kategori baru
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama_kategori' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
        ]);

        KategoriProduk::create($validated);

        return redirect()->back()
            ->with('success', 'Kategori berhasil ditambahkan.');
    }

    // Memperbarui kategori
    public function update(Request $request, int $id): RedirectResponse
    {
        /** @var KategoriProduk $kategori */
        $kategori = KategoriProduk::query()->findOrFail($id);

        $validated = $request->validate([
            'nama_kategori' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
        ]);

        $kategori->update($validated);

        return redirect()->back()
            ->with('success', 'Kategori berhasil diperbarui.');
    }

    // Menghapus kategori
    public function destroy(int $id): RedirectResponse
    {
        /** @var KategoriProduk $kategori */
        $kategori = KategoriProduk::query()->findOrFail($id);

        $masihDigunakan = DB::table('produk')
            ->where('id_kategori', $kategori->id_kategori)
            ->exists();

        if ($masihDigunakan) {
            return redirect()->back()->withErrors([
                'kategori' => 'Kategori tidak dapat dihapus karena masih digunakan oleh produk.',
            ]);
        }

        $kategori->delete();

        return redirect()->back()
            ->with('success', 'Kategori berhasil dihapus.');
    }
}
