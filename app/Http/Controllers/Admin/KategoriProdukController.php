<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\KategoriProduk;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class KategoriProdukController extends Controller
{
    // Menampilkan semua kategori
    public function index()
    {
        $kategori = KategoriProduk::latest()->get();

        return Inertia::render('admin/kategori/index', [
            'kategori' => $kategori,
        ]);
    }

    // Menyimpan kategori baru
    public function store(Request $request)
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
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'nama_kategori' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
        ]);

        $kategori = KategoriProduk::findOrFail($id);
        $kategori->update($validated);

        return redirect()->back()
            ->with('success', 'Kategori berhasil diperbarui.');
    }

    // Menghapus kategori
    public function destroy($id)
    {
        $kategori = KategoriProduk::findOrFail($id);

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
