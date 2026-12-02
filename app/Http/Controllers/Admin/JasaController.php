<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class JasaController extends Controller
{
    public function index(): Response
    {
        $jasa = DB::table('jasa')
            ->select(
                'id_jasa',
                'nama_jasa',
                'deskripsi',
                'harga',
                'satuan',
                'gambar',
                'status'
            )
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('admin/jasa/index', [
            'jasa' => $jasa,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama_jasa' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'harga' => 'required|numeric|min:0',
            'satuan' => 'nullable|string|max:50',
            'status' => 'required|in:aktif,nonaktif',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if ($request->hasFile('gambar')) {
            $validated['gambar'] = $request->file('gambar')
                ->store('jasa', 'public');
        }

        $validated['created_at'] = now();
        $validated['updated_at'] = now();

        DB::table('jasa')->insert($validated);

        return redirect()->route('admin.jasa.index')
            ->with('success', 'Jasa berhasil ditambahkan.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $jasa = DB::table('jasa')
            ->where('id_jasa', $id)
            ->first();

        if (! $jasa) {
            return redirect()->route('admin.jasa.index')
                ->with('error', 'Jasa tidak ditemukan.');
        }

        $validated = $request->validate([
            'nama_jasa' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'harga' => 'required|numeric|min:0',
            'satuan' => 'nullable|string|max:50',
            'status' => 'required|in:aktif,nonaktif',
            'gambar' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $gambarBaru = null;

        if ($request->hasFile('gambar')) {
            $gambarBaru = $request->file('gambar')
                ->store('jasa', 'public');

            $validated['gambar'] = $gambarBaru;
        }

        $validated['updated_at'] = now();

        try {
            DB::table('jasa')
                ->where('id_jasa', $id)
                ->update($validated);
        } catch (Throwable $e) {
            if ($gambarBaru) {
                Storage::disk('public')->delete($gambarBaru);
            }

            throw $e;
        }

        if ($gambarBaru && $jasa->gambar) {
            Storage::disk('public')->delete($jasa->gambar);
        }

        return redirect()->route('admin.jasa.index')
            ->with('success', 'Jasa berhasil diperbarui.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $jasa = DB::table('jasa')
            ->where('id_jasa', $id)
            ->first();

        if (! $jasa) {
            return redirect()->route('admin.jasa.index')
                ->with('error', 'Jasa tidak ditemukan.');
        }

        $sudahDigunakan = DB::table('detail_pesanan')
            ->where('id_jasa', $id)
            ->exists();

        if ($sudahDigunakan) {
            return redirect()->route('admin.jasa.index')
                ->with(
                    'error',
                    'Jasa tidak dapat dihapus karena sudah tercatat dalam pesanan. Ubah status jasa menjadi nonaktif jika tidak ingin menjualnya lagi.'
                );
        }

        DB::table('jasa')
            ->where('id_jasa', $id)
            ->delete();

        if ($jasa->gambar) {
            Storage::disk('public')->delete($jasa->gambar);
        }

        return redirect()->route('admin.jasa.index')
            ->with('success', 'Jasa berhasil dihapus.');
    }
}
