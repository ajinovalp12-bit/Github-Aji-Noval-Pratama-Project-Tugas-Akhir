<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProdukController extends Controller
{
    public function index(): Response
    {
        $produk = DB::table('produk')
            ->leftJoin(
                'kategori_produk',
                'produk.id_kategori',
                '=',
                'kategori_produk.id_kategori'
            )
            ->select(
                'produk.id_produk',
                'produk.id_kategori',
                'produk.nama_produk',
                'produk.kode_produk',
                'produk.deskripsi',
                'produk.harga',
                'produk.stok',
                'produk.gambar',
                'produk.status',
                'kategori_produk.nama_kategori'
            )
            ->orderByDesc('produk.created_at')
            ->get();

        $kategori = DB::table('kategori_produk')
            ->select('id_kategori', 'nama_kategori')
            ->orderBy('nama_kategori')
            ->get();

        return Inertia::render('admin/produk/index', [
            'produk' => $produk,
            'kategori' => $kategori,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id_kategori' => 'required|exists:kategori_produk,id_kategori',
            'nama_produk' => 'required|string|max:255',
            'kode_produk' => 'required|string|max:50|unique:produk,kode_produk',
            'deskripsi' => 'nullable|string',
            'harga' => 'required|numeric|min:0',
            'stok' => 'required|integer|min:0',
            'status' => 'required|in:aktif,nonaktif',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if ($request->hasFile('gambar')) {
            $validated['gambar'] = $request->file('gambar')
                ->store('produk', 'public');
        }

        $validated['created_at'] = now();
        $validated['updated_at'] = now();

        DB::table('produk')->insert($validated);

        return redirect()
            ->route('admin.produk.index')
            ->with('success', 'Produk berhasil ditambahkan.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'id_kategori' => 'required|exists:kategori_produk,id_kategori',
            'nama_produk' => 'required|string|max:255',
            'kode_produk' => 'required|string|max:50|unique:produk,kode_produk,'.$id.',id_produk',
            'deskripsi' => 'nullable|string',
            'harga' => 'required|numeric|min:0',
            'stok' => 'required|integer|min:0',
            'status' => 'required|in:aktif,nonaktif',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $produk = DB::table('produk')
            ->where('id_produk', $id)
            ->first();

        if (! $produk) {
            abort(404);
        }

        $gambarLama = $produk->gambar;
        $gambarBaru = null;

        if ($request->hasFile('gambar')) {
            $gambarBaru = $request->file('gambar')
                ->store('produk', 'public');

            $validated['gambar'] = $gambarBaru;
        }

        $validated['updated_at'] = now();

        try {
            DB::table('produk')
                ->where('id_produk', $id)
                ->update($validated);
        } catch (\Throwable $e) {
            if ($gambarBaru) {
                Storage::disk('public')->delete($gambarBaru);
            }

            throw $e;
        }

        // Hapus gambar lama setelah data berhasil diperbarui.
        if ($gambarBaru && $gambarLama) {
            Storage::disk('public')->delete($gambarLama);
        }

        return redirect()
            ->route('admin.produk.index')
            ->with('success', 'Produk berhasil diperbarui.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $produk = DB::table('produk')
            ->where('id_produk', $id)
            ->first();

        if (! $produk) {
            return redirect()
                ->route('admin.produk.index')
                ->with('error', 'Produk tidak ditemukan.');
        }

        // Produk yang sudah digunakan dalam pesanan tidak boleh dihapus.
        $sudahDigunakan = DB::table('detail_pesanan')
            ->where('id_produk', $id)
            ->exists();

        if ($sudahDigunakan) {
            return redirect()
                ->route('admin.produk.index')
                ->with('error', 'Produk tidak dapat dihapus karena sudah tercatat dalam pesanan. Ubah status produk menjadi nonaktif jika tidak ingin menjualnya lagi.');
        }

        // Hapus data produk terlebih dahulu.
        DB::table('produk')
            ->where('id_produk', $id)
            ->delete();

        // Hapus gambar setelah data berhasil dihapus.
        if ($produk->gambar) {
            Storage::disk('public')->delete($produk->gambar);
        }

        return redirect()
            ->route('admin.produk.index')
            ->with('success', 'Produk berhasil dihapus.');
    }
}
